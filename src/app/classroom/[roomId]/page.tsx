import { Suspense } from "react";
import {
  ClassroomView,
  type ClassroomAttendanceView,
  type ClassroomBookingView,
  type ClassroomReviewView,
} from "@/components/classroom/ClassroomView";
import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Online Classroom",
  description:
    "Booking-linked Info Hub Zimbabwe online lesson room with attendance tracking and low-bandwidth controls.",
  path: "/classroom",
  noIndex: true,
});

async function ClassroomContent({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const [user, supabase] = await Promise.all([
    getSessionUser(),
    createSupabaseServerClient(),
  ]);

  if (!supabase) {
    return (
      <ClassroomView
        roomToken={roomId}
        signedIn={Boolean(user)}
        configured={false}
        booking={null}
        studentName={null}
        tutorName={null}
        attendance={null}
        review={null}
        isStudent={false}
        isTutor={false}
      />
    );
  }

  if (!user) {
    return (
      <ClassroomView
        roomToken={roomId}
        signedIn={false}
        configured
        booking={null}
        studentName={null}
        tutorName={null}
        attendance={null}
        review={null}
        isStudent={false}
        isTutor={false}
      />
    );
  }

  const { data: bookingRow } = await supabase
    .from("lesson_bookings")
    .select(
      "id, student_id, tutor_id, subject, curriculum, lesson_format, status, scheduled_start, scheduled_end, slot_label, room_token"
    )
    .eq("room_token", roomId)
    .maybeSingle();

  if (!bookingRow) {
    return (
      <ClassroomView
        roomToken={roomId}
        signedIn
        configured
        booking={null}
        studentName={null}
        tutorName={null}
        attendance={null}
        review={null}
        isStudent={false}
        isTutor={false}
      />
    );
  }

  const booking: ClassroomBookingView = {
    id: String(bookingRow.id),
    subject: String(bookingRow.subject),
    curriculum: String(bookingRow.curriculum),
    lessonFormat: String(bookingRow.lesson_format),
    status: String(bookingRow.status),
    scheduledStart: String(bookingRow.scheduled_start),
    scheduledEnd: String(bookingRow.scheduled_end),
    slotLabel: (bookingRow.slot_label as string | null) ?? null,
    roomToken: String(bookingRow.room_token),
  };

  const isStudent = bookingRow.student_id === user.id;
  const [
    { data: participant },
    { data: attendanceRow },
    { data: reviewRow },
    { data: tutorProfile },
  ] = await Promise.all([
    supabase
      .from("lesson_participants")
      .select("student_name, tutor_name")
      .eq("booking_id", booking.id)
      .maybeSingle(),
    supabase
      .from("lesson_attendance")
      .select(
        "attendance_status, completion_confirmed, student_joined_at, tutor_joined_at, duration_minutes"
      )
      .eq("booking_id", booking.id)
      .maybeSingle(),
    supabase
      .from("tutor_reviews")
      .select("rating, comment")
      .eq("booking_id", booking.id)
      .maybeSingle(),
    supabase
      .from("tutor_profiles")
      .select("id")
      .eq("id", bookingRow.tutor_id)
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const attendance: ClassroomAttendanceView | null = attendanceRow
    ? {
        status: String(attendanceRow.attendance_status),
        completionConfirmed: attendanceRow.completion_confirmed === true,
        studentJoinedAt:
          (attendanceRow.student_joined_at as string | null) ?? null,
        tutorJoinedAt:
          (attendanceRow.tutor_joined_at as string | null) ?? null,
        durationMinutes:
          attendanceRow.duration_minutes === null
            ? null
            : Number(attendanceRow.duration_minutes),
      }
    : null;

  const review: ClassroomReviewView | null = reviewRow
    ? {
        rating: Number(reviewRow.rating),
        comment: (reviewRow.comment as string | null) ?? null,
      }
    : null;

  return (
    <ClassroomView
      roomToken={roomId}
      signedIn
      configured
      booking={booking}
      studentName={(participant?.student_name as string | null) ?? null}
      tutorName={(participant?.tutor_name as string | null) ?? null}
      attendance={attendance}
      review={review}
      isStudent={isStudent}
      isTutor={!isStudent && Boolean(tutorProfile)}
    />
  );
}

export default function ClassroomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-[calc(2.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
            Loading classroom session...
          </div>
        }
      >
        <ClassroomContent params={params} />
      </Suspense>
    </div>
  );
}
