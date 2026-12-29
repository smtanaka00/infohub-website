"use server";

import { revalidatePath } from "next/cache";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";
import { getSessionUser } from "@/lib/auth/session";

export async function submitParentLinkRequest(
  formData: FormData
): Promise<ActionState> {
  const studentEmail = safeText(formData.get("studentEmail"), 200).toLowerCase();
  const relationship =
    safeText(formData.get("relationship"), 80) || "Parent / Guardian";

  if (!studentEmail || !studentEmail.includes("@")) {
    return { ok: false, error: "Enter the student's account email." };
  }

  const [session, context] = await Promise.all([
    getSessionUser(),
    getActionContext(),
  ]);
  if (!context.supabase) return NOT_CONFIGURED;
  if (!context.user) return AUTH_REQUIRED;

  const hasParentRole = (session?.roles ?? []).some(
    (entry) => entry.role === "parent" && entry.status === "active"
  );
  if (!hasParentRole) {
    return {
      ok: false,
      error:
        "A parent or guardian role is required. Register with the Parent role or contact Info Hub.",
    };
  }

  const { error } = await context.supabase.from("parent_link_requests").insert({
    parent_id: context.user.id,
    student_email: studentEmail,
    relationship,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error:
          "You have already requested a link to this student. Info Hub will review it.",
      };
    }
    return { ok: false, error: "We could not submit the link request." };
  }

  revalidatePath("/portal/parent");
  revalidatePath("/admin/parent-links");
  return {
    ok: true,
    message:
      "Link request submitted. Info Hub will verify the student's consent before granting access.",
  };
}
