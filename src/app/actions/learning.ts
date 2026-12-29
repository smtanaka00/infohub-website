"use server";

import { revalidatePath } from "next/cache";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";

export async function submitAssignment(
  formData: FormData
): Promise<ActionState> {
  const assignmentId = safeText(formData.get("assignmentId"), 80);
  const text = safeText(formData.get("text"), 20000);

  if (!assignmentId) {
    return { ok: false, error: "Missing assignment." };
  }
  if (text.length < 1) {
    return { ok: false, error: "Write a response before submitting." };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const { data: assignment } = await supabase
    .from("lms_assignments")
    .select("id, module_id")
    .eq("id", assignmentId)
    .maybeSingle();

  if (!assignment) {
    return {
      ok: false,
      error: "This assignment is not available for your enrolment.",
    };
  }

  const { data: latest } = await supabase
    .from("lms_submissions")
    .select("version_number")
    .eq("assignment_id", assignmentId)
    .eq("student_id", user.id)
    .order("version_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextVersion = Number(latest?.version_number ?? 0) + 1;

  const { error } = await supabase.from("lms_submissions").insert({
    assignment_id: assignmentId,
    student_id: user.id,
    version_number: nextVersion,
    typed_response: text,
    status: "submitted",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "A new version was just submitted. Please refresh and try again.",
      };
    }
    return {
      ok: false,
      error:
        "We could not save your submission. Check that your mentorship enrolment is active.",
    };
  }

  revalidatePath("/portal/learning");
  return {
    ok: true,
    message: `Version ${nextVersion} submitted.`,
    data: { version: nextVersion },
  };
}
