"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { safeText } from "@/lib/actions/context";
import {
  hasAnyRole,
  ROLE_ADMIN_CONTENT,
  ROLE_ADMIN_FINANCE,
  ROLE_ADMIN_PROGRAMME,
  ROLE_ADMIN_TUTOR,
  ROLE_SUPER_ADMIN,
} from "@/lib/auth/admin";
import { ROLE_DIRECTORY } from "@/lib/auth/roles";
import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ROLE_VALUES = new Set(Object.keys(ROLE_DIRECTORY));
const ROLE_STATUSES = new Set(["pending", "active", "suspended", "revoked"]);
const TUTOR_STATUSES = new Set([
  "pending",
  "verified",
  "rejected",
  "suspended",
]);
const CHAMPION_STATUSES = new Set(["pending", "approved", "suspended"]);
const HOST_STATUSES = new Set(["pending", "approved", "suspended", "rejected"]);
const REFERRAL_STATUSES = new Set([
  "submitted",
  "under_review",
  "verified",
  "matched",
  "declined",
]);
const ENQUIRY_STATUSES = new Set(["new", "in_progress", "closed"]);
const ENROLMENT_STATUSES = new Set(["active", "revoked", "withdrawn", "expired"]);

function safeReturnTo(value: string): string {
  return value.startsWith("/admin") ? value : "/admin";
}

/**
 * Single role-gated mutation entry point for the admin console. Each branch
 * re-checks the caller's active role server-side; RLS independently enforces
 * the same boundaries. Every mutation writes an audit log row.
 */
export async function adminUpdate(formData: FormData): Promise<void> {
  const entity = safeText(formData.get("entity"), 40);
  const id = safeText(formData.get("id"), 80);
  const status = safeText(formData.get("status"), 40);
  const value = safeText(formData.get("value"), 40);
  const returnTo = safeReturnTo(
    safeText(formData.get("returnTo"), 200) || "/admin"
  );

  const [user, supabase] = await Promise.all([
    getSessionUser(),
    createSupabaseServerClient(),
  ]);
  if (!supabase || !user) {
    redirect("/login?next=/admin");
  }

  const finish = (message: string): never => {
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/tutor");
    revalidatePath("/portal/learning");
    revalidatePath("/portal/parent");
    revalidatePath("/portal/champions");
    revalidatePath("/portal/host-families");
    revalidatePath("/portal/donors");
    redirect(`${returnTo}?notice=${encodeURIComponent(message)}`);
  };

  const audit = async (
    action: string,
    targetTable: string,
    targetId: string | null,
    metadata: Record<string, unknown> = {}
  ) => {
    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action,
      target_table: targetTable,
      target_id: targetId,
      metadata,
    });
  };

  if (entity === "role") {
    if (!hasAnyRole(user, ROLE_SUPER_ADMIN)) {
      finish("Only a super administrator can change roles.");
    }
    const role = safeText(formData.get("role"), 40);
    if (!id || !ROLE_VALUES.has(role) || !ROLE_STATUSES.has(status)) {
      finish("Invalid role update.");
    }
    const { error } = await supabase
      .from("user_roles")
      .update({ status })
      .eq("id", id);
    if (error) finish("Could not update the role.");
    await audit("role_status_changed", "user_roles", id, { role, status });
    finish(`Role ${role} set to ${status}.`);
  }

  if (entity === "tutor") {
    if (!hasAnyRole(user, ROLE_ADMIN_TUTOR)) {
      finish("Only a tutor verification administrator can review tutors.");
    }
    if (!id || !TUTOR_STATUSES.has(status)) finish("Invalid tutor status.");
    const { error } = await supabase
      .from("tutor_profiles")
      .update({
        verification_status: status,
        verified_at: status === "verified" ? new Date().toISOString() : null,
        verified_by: status === "verified" ? user.id : null,
      })
      .eq("id", id);
    if (error) finish("Could not update the tutor.");
    await audit("tutor_verification_changed", "tutor_profiles", id, { status });
    finish(`Tutor marked ${status}.`);
  }

  if (entity === "tutor_accepting") {
    if (!hasAnyRole(user, ROLE_ADMIN_TUTOR)) {
      finish("Only a tutor verification administrator can update tutors.");
    }
    const accepting = value === "true";
    const { error } = await supabase
      .from("tutor_profiles")
      .update({ is_accepting_bookings: accepting })
      .eq("id", id);
    if (error) finish("Could not update booking availability.");
    await audit("tutor_accepting_changed", "tutor_profiles", id, {
      accepting,
    });
    finish(accepting ? "Tutor is accepting bookings." : "Tutor paused bookings.");
  }

  if (entity === "champion") {
    if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
      finish("Only a programme administrator can review champions.");
    }
    if (!id || !CHAMPION_STATUSES.has(status)) finish("Invalid champion status.");
    const { error } = await supabase
      .from("champion_profiles")
      .update({ status })
      .eq("id", id);
    if (error) finish("Could not update the champion profile.");
    await audit("champion_status_changed", "champion_profiles", id, { status });
    finish(`Champion marked ${status}.`);
  }

  if (entity === "host") {
    if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
      finish("Only a programme administrator can review hosts.");
    }
    if (!id || !HOST_STATUSES.has(status)) finish("Invalid host status.");
    const { error } = await supabase
      .from("host_profiles")
      .update({
        verification_status: status,
        verified_at: status === "approved" ? new Date().toISOString() : null,
      })
      .eq("id", id);
    if (error) finish("Could not update the host profile.");
    await audit("host_verification_changed", "host_profiles", id, { status });
    finish(`Host marked ${status}.`);
  }

  if (entity === "coordinator") {
    if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
      finish("Only a programme administrator can review coordinators.");
    }
    if (!id || !CHAMPION_STATUSES.has(status)) finish("Invalid coordinator status.");
    const { error } = await supabase
      .from("host_coordinators")
      .update({ status })
      .eq("id", id);
    if (error) finish("Could not update the coordinator.");
    await audit("coordinator_status_changed", "host_coordinators", id, {
      status,
    });
    finish(`Coordinator marked ${status}.`);
  }

  if (entity === "donor") {
    if (!hasAnyRole(user, ROLE_ADMIN_FINANCE)) {
      finish("Only a finance administrator can verify donors.");
    }
    const verified = value === "true";
    const { error } = await supabase
      .from("donor_profiles")
      .update({ is_verified: verified })
      .eq("id", id);
    if (error) finish("Could not update the donor profile.");
    await audit("donor_verification_changed", "donor_profiles", id, {
      verified,
    });
    finish(verified ? "Donor verified." : "Donor verification removed.");
  }

  if (entity === "referral") {
    if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
      finish("Only a programme administrator can review referrals.");
    }
    if (!id || !REFERRAL_STATUSES.has(status)) finish("Invalid referral status.");
    const { error } = await supabase
      .from("student_referrals")
      .update({ verification_status: status })
      .eq("id", id);
    if (error) finish("Could not update the referral.");
    await audit("referral_status_changed", "student_referrals", id, {
      status,
    });
    finish(`Referral marked ${status}.`);
  }

  if (entity === "enquiry") {
    if (!hasAnyRole(user, ROLE_ADMIN_CONTENT)) {
      finish("Only a content administrator can manage enquiries.");
    }
    if (!id || !ENQUIRY_STATUSES.has(status)) finish("Invalid enquiry status.");
    const { error } = await supabase
      .from("contact_enquiries")
      .update({ status })
      .eq("id", id);
    if (error) finish("Could not update the enquiry.");
    await audit("enquiry_status_changed", "contact_enquiries", id, { status });
    finish(`Enquiry marked ${status.replaceAll("_", " ")}.`);
  }

  if (entity === "enrolment") {
    if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
      finish("Only a programme administrator can manage enrolments.");
    }
    const studentEmail = safeText(formData.get("studentEmail"), 200).toLowerCase();
    const programmeSlug = safeText(formData.get("programmeSlug"), 120);
    if (!studentEmail || !programmeSlug || !ENROLMENT_STATUSES.has(status)) {
      finish("Add a student email, programme and valid status.");
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", studentEmail)
      .maybeSingle();
    if (!profile) return finish("No student profile found for that email.");
    const { data: programme } = await supabase
      .from("mentorship_programmes")
      .select("id")
      .eq("slug", programmeSlug)
      .maybeSingle();
    if (!programme) return finish("Programme not found.");

    const { error } = await supabase.from("mentorship_enrollments").upsert(
      {
        programme_id: programme.id,
        student_id: profile.id,
        status,
        payment_verified: status === "active",
      },
      { onConflict: "programme_id,student_id" }
    );
    if (error) finish("Could not update the enrolment.");
    await audit("enrolment_status_changed", "mentorship_enrollments", null, {
      studentEmail,
      programmeSlug,
      status,
    });
    finish(
      status === "active"
        ? "Enrolment activated. The student can now access the learning portal."
        : `Enrolment marked ${status}.`
    );
  }

  if (entity === "parent_link") {
    if (!hasAnyRole(user, ROLE_ADMIN_PROGRAMME)) {
      finish("Only a programme administrator can approve parent links.");
    }
    if (!id || !["approved", "rejected"].includes(status)) {
      finish("Invalid parent link decision.");
    }
    const notes = safeText(formData.get("notes"), 1000);
    const { data: request } = await supabase
      .from("parent_link_requests")
      .select("id, parent_id, student_email, relationship")
      .eq("id", id)
      .maybeSingle();
    if (!request) return finish("Parent link request not found.");

    if (status === "approved") {
      const { data: student } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", String(request.student_email).toLowerCase())
        .maybeSingle();
      if (!student) return finish("No student profile found for that email.");
      const { error: linkError } = await supabase
        .from("parent_student_links")
        .upsert(
          {
            parent_id: request.parent_id,
            student_id: student.id,
            relationship: request.relationship,
            consent_verified: true,
            can_view_bookings: true,
            can_view_progress: true,
          },
          { onConflict: "parent_id,student_id" }
        );
      if (linkError) finish("Could not create the parent link.");
    }

    const { error } = await supabase
      .from("parent_link_requests")
      .update({
        status,
        admin_notes: notes || null,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) finish("Could not update the request.");
    await audit("parent_link_reviewed", "parent_link_requests", id, {
      status,
    });
    finish(
      status === "approved"
        ? "Parent link approved. The parent can now view consented records."
        : "Parent link request rejected."
    );
  }

  finish("Unknown admin action.");
}
