"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";
import { activeRoleIds, getSessionUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData): Promise<ActionState> {
  const fullName = safeText(formData.get("fullName"), 120);
  const city = safeText(formData.get("city"), 120);
  const province = safeText(formData.get("province"), 80);
  const mobile = safeText(formData.get("mobile"), 40);

  if (!fullName) return { ok: false, error: "Add your full name." };

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      city_town: city || null,
      province: province || null,
      mobile_number: mobile || null,
    })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: "Could not update your profile." };
  }

  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { ok: true, message: "Profile updated." };
}

export async function updatePassword(
  formData: FormData
): Promise<ActionState> {
  const password = safeText(formData.get("password"), 200);
  const confirm = safeText(formData.get("confirm"), 200);

  if (password.length < 8) {
    return { ok: false, error: "Use at least 8 characters." };
  }
  if (password !== confirm) {
    return { ok: false, error: "The passwords do not match." };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, message: "Password updated. You can continue to your dashboard." };
}

export async function deleteAccount(
  formData: FormData
): Promise<ActionState> {
  const confirmation = safeText(formData.get("confirmation"), 20);
  if (confirmation !== "DELETE") {
    return { ok: false, error: 'Type DELETE to confirm account deletion.' };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const session = await getSessionUser();
  const roles = activeRoleIds(session);
  const restrictedRoles = roles.filter(
    (role) => !["student", "parent"].includes(role)
  );
  if (restrictedRoles.length > 0) {
    return {
      ok: false,
      error:
        "Accounts with tutor, champion, host, donor or administrator roles cannot be self-deleted because they may hold bookings, referrals or financial records. Email info@infohubzim.org and we will delete it safely.",
    };
  }

  const [{ count: payments }, { count: bookings }] = await Promise.all([
    supabase
      .from("payment_transactions")
      .select("id", { count: "exact", head: true })
      .eq("student_id", user.id),
    supabase
      .from("lesson_bookings")
      .select("id", { count: "exact", head: true })
      .eq("student_id", user.id)
      .eq("status", "confirmed"),
  ]);

  if ((payments ?? 0) > 0) {
    return {
      ok: false,
      error:
        "Your account has payment records. Email info@infohubzim.org so we can delete it without losing financial history.",
    };
  }
  if ((bookings ?? 0) > 0) {
    return {
      ok: false,
      error:
        "Cancel your active lesson bookings before deleting your account, or email info@infohubzim.org for help.",
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NOT_CONFIGURED;

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return {
      ok: false,
      error:
        "We could not delete the account automatically. Email info@infohubzim.org and we will complete it.",
    };
  }

  await supabase.auth.signOut();
  redirect("/");
}
