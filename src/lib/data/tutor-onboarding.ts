import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface TutorOnboardingProfile {
  id: string;
  slug: string | null;
  verification_status: string;
  subjects: string[];
  curricula: string[];
  academic_levels: string[];
  hourly_rate_usd: number;
  bio: string | null;
  qualifications_summary: string | null;
  is_accepting_bookings: boolean;
}

export interface TutorAvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
}

export interface TutorPayoutView {
  wallet_number: string;
  account_holder_name: string | null;
  verification_status: string;
}

export interface TutorOnboardingData {
  profile: TutorOnboardingProfile | null;
  availability: TutorAvailabilitySlot[];
  payout: TutorPayoutView | null;
}

export async function getTutorOnboardingData(
  userId: string
): Promise<TutorOnboardingData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { profile: null, availability: [], payout: null };

  const { data: profileRow } = await supabase
    .from("tutor_profiles")
    .select(
      "id, slug, verification_status, subjects, curricula, academic_levels, hourly_rate_usd, bio, qualifications_summary, is_accepting_bookings"
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (!profileRow) return { profile: null, availability: [], payout: null };

  const profile: TutorOnboardingProfile = {
    id: String(profileRow.id),
    slug: (profileRow.slug as string | null) ?? null,
    verification_status: String(profileRow.verification_status),
    subjects: (profileRow.subjects as string[]) ?? [],
    curricula: (profileRow.curricula as string[]) ?? [],
    academic_levels: (profileRow.academic_levels as string[]) ?? [],
    hourly_rate_usd: Number(profileRow.hourly_rate_usd ?? 0),
    bio: (profileRow.bio as string | null) ?? null,
    qualifications_summary:
      (profileRow.qualifications_summary as string | null) ?? null,
    is_accepting_bookings: profileRow.is_accepting_bookings !== false,
  };

  const [{ data: availabilityRows }, { data: payoutRow }] = await Promise.all([
    supabase
      .from("tutor_availability")
      .select("day_of_week, start_time, end_time")
      .eq("tutor_id", profile.id)
      .eq("is_active", true)
      .order("day_of_week", { ascending: true })
      .order("start_time", { ascending: true }),
    supabase
      .from("tutor_payout_destinations")
      .select("wallet_number, account_holder_name, verification_status")
      .eq("tutor_id", profile.id)
      .maybeSingle(),
  ]);

  return {
    profile,
    availability: ((availabilityRows ?? []) as Array<Record<string, unknown>>).map(
      (row) => ({
        day_of_week: Number(row.day_of_week),
        start_time: String(row.start_time),
        end_time: String(row.end_time),
      })
    ),
    payout: payoutRow
      ? {
          wallet_number: String(payoutRow.wallet_number),
          account_holder_name:
            (payoutRow.account_holder_name as string | null) ?? null,
          verification_status: String(payoutRow.verification_status),
        }
      : null,
  };
}
