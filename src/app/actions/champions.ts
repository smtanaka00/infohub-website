"use server";

import { revalidatePath } from "next/cache";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";

function makeReferenceCode(): string {
  return `REF-ZW-${Math.floor(1000 + Math.random() * 9000)}`;
}

async function ensureChampionProfile(
  supabase: NonNullable<Awaited<ReturnType<typeof getActionContext>>["supabase"]>,
  userId: string,
  input: {
    schoolName: string;
    province: string;
    district: string;
    positionTitle: string;
    safeguardingAgreed: boolean;
  }
): Promise<{ id: string } | { error: string }> {
  const { data: existing } = await supabase
    .from("champion_profiles")
    .select("id, status")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) {
    if (existing.status === "suspended") {
      return { error: "Your champion account is suspended. Contact Info Hub." };
    }
    const { error } = await supabase
      .from("champion_profiles")
      .update({
        school_name: input.schoolName,
        province: input.province,
        district: input.district,
        position_title: input.positionTitle,
        safeguarding_signed: input.safeguardingAgreed,
      })
      .eq("id", existing.id);
    if (error) return { error: "Could not update your champion profile." };
    return { id: String(existing.id) };
  }

  const { data: created, error } = await supabase
    .from("champion_profiles")
    .insert({
      user_id: userId,
      province: input.province,
      district: input.district,
      school_name: input.schoolName,
      school_classification: "Unspecified",
      position_title: input.positionTitle,
      safeguarding_signed: input.safeguardingAgreed,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !created) {
    return { error: "Could not create your champion profile." };
  }
  return { id: String(created.id) };
}

export async function submitReferral(
  formData: FormData
): Promise<ActionState> {
  const schoolName = safeText(formData.get("schoolName"), 200);
  const province = safeText(formData.get("province"), 80);
  const district = safeText(formData.get("district"), 120);
  const positionTitle = safeText(formData.get("positionTitle"), 120);
  const academicLevel = safeText(formData.get("academicLevel"), 120);
  const category = safeText(formData.get("category"), 120);
  const estimatedUsd = Number(formData.get("estimatedUsd"));
  const needSummary = safeText(formData.get("needSummary"), 4000);
  const consentObtained = formData.get("consentObtained") === "on";
  const safeguardingAgreed = formData.get("safeguardingAgreed") === "on";

  if (
    !schoolName ||
    !province ||
    !district ||
    !academicLevel ||
    !category ||
    !needSummary
  ) {
    return { ok: false, error: "Please complete all required referral fields." };
  }
  if (!consentObtained) {
    return {
      ok: false,
      error: "Student / guardian consent must be confirmed before submitting.",
    };
  }
  if (!safeguardingAgreed) {
    return {
      ok: false,
      error: "Please agree to the Info Hub safeguarding policy.",
    };
  }
  if (!Number.isFinite(estimatedUsd) || estimatedUsd <= 0) {
    return { ok: false, error: "Enter a valid estimated amount in USD." };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const champion = await ensureChampionProfile(supabase, user.id, {
    schoolName,
    province,
    district,
    positionTitle: positionTitle || "Teacher",
    safeguardingAgreed,
  });
  if ("error" in champion) return { ok: false, error: champion.error };

  let lastError: string | null = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const referenceCode = makeReferenceCode();
    const { error } = await supabase.from("student_referrals").insert({
      champion_id: champion.id,
      student_reference_code: referenceCode,
      school_name: schoolName,
      academic_level: academicLevel,
      assistance_category: category,
      estimated_amount_usd: estimatedUsd,
      need_summary: needSummary,
      consent_obtained: true,
      verification_status: "submitted",
    });
    if (!error) {
      revalidatePath("/portal/champions");
      return {
        ok: true,
        message: "Confidential referral submitted for review.",
        data: { referenceCode },
      };
    }
    lastError = error.code === "23505" ? "duplicate-code" : error.message;
    if (error.code !== "23505") break;
  }

  return {
    ok: false,
    error:
      lastError === "duplicate-code"
        ? "Could not generate a reference code. Please try again."
        : "We could not save the referral. Please try again.",
  };
}

export async function submitActivityReport(
  formData: FormData
): Promise<ActionState> {
  const activityTitle = safeText(formData.get("activityTitle"), 200);
  const activityDate = safeText(formData.get("activityDate"), 40);
  const studentsReached = Number(formData.get("studentsReached"));
  const topics = safeText(formData.get("topics"), 2000);
  const schoolName = safeText(formData.get("schoolName"), 200);

  if (!activityTitle || !activityDate || !topics) {
    return {
      ok: false,
      error: "Add the activity title, date and topics covered.",
    };
  }
  if (!Number.isFinite(studentsReached) || studentsReached < 1) {
    return { ok: false, error: "Enter how many students were reached." };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const { data: champion } = await supabase
    .from("champion_profiles")
    .select("id, school_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!champion) {
    return {
      ok: false,
      error:
        "Submit a confidential referral first so we can create your champion profile.",
    };
  }

  const { error } = await supabase.from("champion_activity_reports").insert({
    champion_id: champion.id,
    school_name: schoolName || champion.school_name,
    activity_title: activityTitle,
    activity_date: activityDate,
    students_reached: Math.round(studentsReached),
    academic_levels: [],
    topics,
  });

  if (error) {
    return { ok: false, error: "We could not save the activity report." };
  }

  revalidatePath("/portal/champions");
  return { ok: true, message: "School activity report recorded." };
}
