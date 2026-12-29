import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { SessionUser } from "@/lib/auth/session";

export interface DashboardBooking {
  id: string;
  subject: string;
  status: string;
  scheduledStart: string;
  slotLabel: string | null;
  roomToken: string;
  tutorName: string;
}

export interface DashboardData {
  rewardsTotal: number;
  activeEnrollmentCount: number;
  upcoming: DashboardBooking[];
  recent: DashboardBooking[];
  completedCount: number;
}

interface BookingRow {
  id: string;
  subject: string;
  status: string;
  scheduled_start: string;
  slot_label: string | null;
  room_token: string;
  tutor_id: string;
}

/**
 * Aggregates the signed-in student's rewards, enrolments and bookings for the
 * dashboard. RLS limits every query to the current user.
 */
export async function getDashboardData(
  user: SessionUser
): Promise<DashboardData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      rewardsTotal: 0,
      activeEnrollmentCount: 0,
      upcoming: [],
      recent: [],
      completedCount: 0,
    };
  }

  const [{ data: rewards }, { data: enrollments }, { data: bookingRows }] =
    await Promise.all([
      supabase
        .from("reward_transactions")
        .select("points_delta")
        .eq("student_id", user.id),
      supabase
        .from("mentorship_enrollments")
        .select("id")
        .eq("student_id", user.id)
        .eq("status", "active")
        .eq("payment_verified", true),
      supabase
        .from("lesson_bookings")
        .select(
          "id, subject, status, scheduled_start, slot_label, room_token, tutor_id"
        )
        .eq("student_id", user.id)
        .order("scheduled_start", { ascending: false }),
    ]);

  const rewardsTotal = ((rewards ?? []) as Array<{ points_delta: number }>).reduce(
    (total, row) => total + Number(row.points_delta ?? 0),
    0
  );

  const bookings = (bookingRows ?? []) as BookingRow[];
  const tutorIds = Array.from(new Set(bookings.map((row) => row.tutor_id)));
  let tutorNames = new Map<string, string>();
  if (tutorIds.length > 0) {
    const { data: tutors } = await supabase
      .from("tutor_directory")
      .select("id, full_name")
      .in("id", tutorIds);
    tutorNames = new Map(
      ((tutors ?? []) as Array<{ id: string; full_name: string }>).map(
        (row) => [row.id, row.full_name]
      )
    );
  }

  const now = Date.now();
  const mapped = bookings.map((row) => ({
    id: row.id,
    subject: row.subject,
    status: row.status,
    scheduledStart: row.scheduled_start,
    slotLabel: row.slot_label,
    roomToken: row.room_token,
    tutorName: tutorNames.get(row.tutor_id) ?? "Info Hub Tutor",
  }));

  return {
    rewardsTotal,
    activeEnrollmentCount: (enrollments ?? []).length,
    upcoming: mapped
      .filter(
        (row) =>
          ["pending", "confirmed"].includes(row.status) &&
          new Date(row.scheduledStart).getTime() >= now
      )
      .sort(
        (a, b) =>
          new Date(a.scheduledStart).getTime() -
          new Date(b.scheduledStart).getTime()
      )
      .slice(0, 5),
    recent: mapped.slice(0, 5),
    completedCount: mapped.filter((row) => row.status === "completed").length,
  };
}
