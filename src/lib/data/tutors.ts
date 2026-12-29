import { TUTORS, type TutorListing } from "@/data/tutors";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface TutorView extends TutorListing {
  /** Supabase tutor_profiles.id (undefined for the static fallback). */
  profileId?: string;
  acceptingBookings: boolean;
  dbBacked: boolean;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function slotLabel(dayOfWeek: number, startTime: string): string {
  const [hours = "00", minutes = "00"] = String(startTime).split(":");
  return `${DAYS[dayOfWeek] ?? "Day"} ${hours}:${minutes} CAT`;
}

const staticFallback = (): TutorView[] =>
  TUTORS.map((tutor) => ({
    ...tutor,
    acceptingBookings: true,
    dbBacked: false,
  }));

/**
 * Live tutor directory. Reads the PII-free `tutor_directory` view plus public
 * availability and review summaries; falls back to the curated static list
 * when Supabase is unavailable or the directory has not been seeded yet.
 */
export async function getTutorListings(): Promise<TutorView[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return staticFallback();

  const [{ data: directory }, { data: availability }, { data: summaries }] =
    await Promise.all([
      supabase.from("tutor_directory").select("*"),
      supabase
        .from("tutor_availability_public")
        .select("*")
        .order("day_of_week", { ascending: true })
        .order("start_time", { ascending: true }),
      supabase.from("tutor_review_summary").select("*"),
    ]);

  if (!directory || directory.length === 0) return staticFallback();

  const staticBySlug = new Map(TUTORS.map((tutor) => [tutor.id, tutor]));
  const availabilityBySlug = new Map<string, Array<Record<string, unknown>>>();
  for (const row of (availability ?? []) as Array<Record<string, unknown>>) {
    const slug = String(row.slug ?? "");
    if (!availabilityBySlug.has(slug)) availabilityBySlug.set(slug, []);
    availabilityBySlug.get(slug)!.push(row);
  }
  const summaryById = new Map(
    ((summaries ?? []) as Array<Record<string, unknown>>).map((row) => [
      String(row.tutor_id),
      row,
    ])
  );

  return (directory as Array<Record<string, unknown>>).map((row) => {
    const slug = String(row.slug ?? row.id);
    const base = staticBySlug.get(slug);
    const summary = summaryById.get(String(row.id));
    const slots = (availabilityBySlug.get(slug) ?? []).map((slot) =>
      slotLabel(
        Number(slot.day_of_week),
        String(slot.start_time ?? "00:00")
      )
    );
    const city = String(row.city_town ?? "");
    const province = String(row.province ?? "");

    return {
      id: slug,
      profileId: String(row.id),
      name: String(row.full_name ?? base?.name ?? "Info Hub Tutor"),
      location:
        [city, province].filter(Boolean).join(", ") || "Zimbabwe",
      verified: true,
      curricula: (row.curricula as TutorListing["curricula"]) ?? base?.curricula ?? [],
      subjects: (row.subjects as string[]) ?? base?.subjects ?? [],
      levels: (row.academic_levels as string[]) ?? base?.levels ?? [],
      formats: base?.formats ?? ["Individual", "Group"],
      hourlyRateUsd: Number(row.hourly_rate_usd ?? base?.hourlyRateUsd ?? 0),
      rating: summary
        ? Number(summary.average_rating)
        : base?.rating ?? 0,
      completedLessons: base?.completedLessons ?? 0,
      languages: base?.languages ?? ["English"],
      bio: String(row.bio ?? base?.bio ?? ""),
      availableSlots:
        slots.length > 0 ? slots : base?.availableSlots ?? [],
      acceptingBookings: row.is_accepting_bookings !== false,
      dbBacked: true,
    } satisfies TutorView;
  });
}

export function getStaticTutor(slug: string): TutorListing | undefined {
  return TUTORS.find((tutor) => tutor.id === slug);
}
