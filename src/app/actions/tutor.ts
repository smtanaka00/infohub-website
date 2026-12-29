"use server";

import { revalidatePath } from "next/cache";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";
import { getSessionUser } from "@/lib/auth/session";

function parseList(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 30)
    )
  );
}

function slugFor(userId: string): string {
  return `tutor-${userId.replace(/-/g, "").slice(0, 12)}`;
}

async function tutorContext() {
  const [session, context] = await Promise.all([
    getSessionUser(),
    getActionContext(),
  ]);
  const hasTutorRole = (session?.roles ?? []).some(
    (entry) => entry.role === "tutor"
  );
  return { session, ...context, hasTutorRole };
}

export async function saveTutorProfile(
  formData: FormData
): Promise<ActionState> {
  const subjects = parseList(safeText(formData.get("subjects"), 500));
  const curricula = parseList(safeText(formData.get("curricula"), 200));
  const levels = parseList(safeText(formData.get("levels"), 400));
  const rate = Number(formData.get("rate"));
  const bio = safeText(formData.get("bio"), 2000);
  const qualifications = safeText(formData.get("qualifications"), 2000);

  if (subjects.length === 0) {
    return { ok: false, error: "Add at least one subject." };
  }
  if (curricula.length === 0) {
    return { ok: false, error: "Select at least one curriculum." };
  }
  if (levels.length === 0) {
    return { ok: false, error: "Add at least one academic level." };
  }
  if (!Number.isFinite(rate) || rate < 0 || rate > 500) {
    return { ok: false, error: "Enter a valid hourly rate in USD." };
  }

  const { supabase, user, hasTutorRole } = await tutorContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;
  if (!hasTutorRole) {
    return {
      ok: false,
      error:
        "Your account does not have a tutor role. Register as a tutor first.",
    };
  }

  const { data: existing } = await supabase
    .from("tutor_profiles")
    .select("id, slug")
    .eq("user_id", user.id)
    .maybeSingle();

  const { error } = await supabase.from("tutor_profiles").upsert(
    {
      user_id: user.id,
      slug: existing?.slug ?? slugFor(user.id),
      subjects,
      curricula,
      academic_levels: levels,
      hourly_rate_usd: Number(rate.toFixed(2)),
      bio: bio || null,
      qualifications_summary: qualifications || null,
      is_accepting_bookings: true,
    },
    { onConflict: "user_id" }
  );

  if (error) {
    return {
      ok: false,
      error: "We could not save your tutor profile. Please try again.",
    };
  }

  revalidatePath("/portal/tutor");
  revalidatePath("/tutor");
  revalidatePath("/admin/tutors");
  return {
    ok: true,
    message:
      "Tutor profile saved. Info Hub will review it before it appears publicly.",
  };
}

export async function saveAvailability(
  formData: FormData
): Promise<ActionState> {
  const raw = safeText(formData.get("slots"), 5000);
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw || "[]");
  } catch {
    return { ok: false, error: "Invalid availability data." };
  }
  if (!Array.isArray(parsed) || parsed.length > 20) {
    return { ok: false, error: "Add up to 20 availability slots." };
  }

  const slots: Array<{
    day_of_week: number;
    start_time: string;
    end_time: string;
  }> = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, error: "Invalid availability slot." };
    }
    const row = entry as Record<string, unknown>;
    const day = Number(row.day_of_week);
    const start = String(row.start_time ?? "");
    const end = String(row.end_time ?? "");
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      return { ok: false, error: "Choose a valid day for each slot." };
    }
    if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) {
      return { ok: false, error: "Use valid start and end times." };
    }
    if (end <= start) {
      return { ok: false, error: "End time must be after start time." };
    }
    slots.push({ day_of_week: day, start_time: start, end_time: end });
  }

  const { supabase, user, hasTutorRole } = await tutorContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;
  if (!hasTutorRole) {
    return { ok: false, error: "A tutor role is required." };
  }

  const { data: profile } = await supabase
    .from("tutor_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!profile) {
    return { ok: false, error: "Save your tutor profile first." };
  }

  const { error: deleteError } = await supabase
    .from("tutor_availability")
    .delete()
    .eq("tutor_id", profile.id);
  if (deleteError) {
    return { ok: false, error: "Could not update availability." };
  }

  if (slots.length > 0) {
    const { error } = await supabase.from("tutor_availability").insert(
      slots.map((slot) => ({
        tutor_id: profile.id,
        day_of_week: slot.day_of_week,
        start_time: slot.start_time,
        end_time: slot.end_time,
        is_active: true,
      }))
    );
    if (error) {
      return { ok: false, error: "Could not save availability." };
    }
  }

  revalidatePath("/portal/tutor");
  revalidatePath("/tutor");
  revalidatePath("/admin/tutors");
  return { ok: true, message: "Availability saved." };
}

export async function savePayoutDestination(
  formData: FormData
): Promise<ActionState> {
  const walletNumber = safeText(formData.get("walletNumber"), 40);
  const accountHolder = safeText(formData.get("accountHolder"), 120);

  if (walletNumber.length < 5) {
    return { ok: false, error: "Enter a valid EcoCash wallet number." };
  }

  const { supabase, user, hasTutorRole } = await tutorContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;
  if (!hasTutorRole) {
    return { ok: false, error: "A tutor role is required." };
  }

  const { data: profile } = await supabase
    .from("tutor_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!profile) {
    return { ok: false, error: "Save your tutor profile first." };
  }

  const { error } = await supabase.from("tutor_payout_destinations").upsert(
    {
      tutor_id: profile.id,
      provider: "ecocash_usd",
      wallet_number: walletNumber,
      currency: "USD",
      account_holder_name: accountHolder || null,
    },
    { onConflict: "tutor_id" }
  );

  if (error) {
    return { ok: false, error: "Could not save your payout destination." };
  }

  revalidatePath("/portal/tutor");
  return {
    ok: true,
    message:
      "Payout destination saved. Finance will verify it before any payout.",
  };
}
