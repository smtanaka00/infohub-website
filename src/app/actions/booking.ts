"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";
import { slotLabel } from "@/lib/data/tutors";

interface TutorRow {
  id: string;
  slug: string;
  hourly_rate_usd: number;
  subjects: string[];
  curricula: string[];
  timezone: string;
  is_accepting_bookings: boolean;
}

interface BookingRow {
  id: string;
  student_id: string;
  tutor_id: string;
  status: string;
  scheduled_start: string;
  scheduled_end: string;
  room_token: string;
}

function nextSlotDate(
  dayOfWeek: number,
  startTime: string,
  endTime: string
): { start: string; end: string } | null {
  const now = new Date();
  // Zimbabwe is UTC+2 year-round (no daylight saving).
  const zimbabweNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const currentDay = zimbabweNow.getUTCDay();
  const delta = (dayOfWeek - currentDay + 7) % 7;
  const [startHour = 0, startMinute = 0] = startTime.split(":").map(Number);
  const [endHour = 0, endMinute = 0] = endTime.split(":").map(Number);

  const start = new Date(
    Date.UTC(
      zimbabweNow.getUTCFullYear(),
      zimbabweNow.getUTCMonth(),
      zimbabweNow.getUTCDate() + delta,
      startHour - 2,
      startMinute
    )
  );
  if (start.getTime() <= now.getTime()) {
    start.setUTCDate(start.getUTCDate() + 7);
  }
  const durationMinutes =
    endHour * 60 + endMinute - (startHour * 60 + startMinute);
  if (durationMinutes <= 0) return null;
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  return { start: start.toISOString(), end: end.toISOString() };
}

async function loadBooking(roomToken: string) {
  const { supabase, user } = await getActionContext();
  if (!supabase) return { supabase, user, booking: null, isStudent: false, isTutor: false };
  if (!user) return { supabase, user, booking: null, isStudent: false, isTutor: false };

  const { data } = await supabase
    .from("lesson_bookings")
    .select(
      "id, student_id, tutor_id, status, scheduled_start, scheduled_end, room_token"
    )
    .eq("room_token", roomToken)
    .maybeSingle();

  const booking = (data as BookingRow | null) ?? null;
  if (!booking) {
    return { supabase, user, booking: null, isStudent: false, isTutor: false };
  }

  const isStudent = booking.student_id === user.id;
  let isTutor = false;
  if (!isStudent) {
    const { data: tutorProfile } = await supabase
      .from("tutor_profiles")
      .select("id")
      .eq("id", booking.tutor_id)
      .eq("user_id", user.id)
      .maybeSingle();
    isTutor = Boolean(tutorProfile);
  }

  return { supabase, user, booking, isStudent, isTutor };
}

export async function createBooking(formData: FormData): Promise<ActionState> {
  const tutorSlug = safeText(formData.get("tutorSlug"), 120);
  const slot = safeText(formData.get("slot"), 80);
  const formatInput = safeText(formData.get("format"), 20);
  const subjectInput = safeText(formData.get("subject"), 120);
  const curriculumInput = safeText(formData.get("curriculum"), 60);

  if (!tutorSlug || !slot) {
    return { ok: false, error: "Choose a tutor, subject and time slot." };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const { data: tutorData } = await supabase
    .from("tutor_profiles")
    .select(
      "id, slug, hourly_rate_usd, subjects, curricula, timezone, is_accepting_bookings"
    )
    .eq("slug", tutorSlug)
    .eq("verification_status", "verified")
    .maybeSingle();

  const tutor = (tutorData as TutorRow | null) ?? null;
  if (!tutor) {
    return { ok: false, error: "This tutor is no longer available." };
  }
  if (!tutor.is_accepting_bookings) {
    return {
      ok: false,
      error: "This tutor is not accepting new bookings right now.",
    };
  }

  const { data: availability } = await supabase
    .from("tutor_availability")
    .select("day_of_week, start_time, end_time")
    .eq("tutor_id", tutor.id)
    .eq("is_active", true);

  const matchingSlot = (
    (availability ?? []) as Array<{
      day_of_week: number;
      start_time: string;
      end_time: string;
    }>
  ).find((row) => slotLabel(row.day_of_week, row.start_time) === slot);

  if (!matchingSlot) {
    return {
      ok: false,
      code: "SLOT_TAKEN",
      error: "That time slot is no longer available. Please choose another.",
    };
  }

  const subject = tutor.subjects.includes(subjectInput)
    ? subjectInput
    : tutor.subjects[0];
  const curriculum = tutor.curricula.includes(curriculumInput)
    ? curriculumInput
    : tutor.curricula[0];

  if (!subject || !curriculum) {
    return { ok: false, error: "This tutor has no bookable subject yet." };
  }

  const times = nextSlotDate(
    matchingSlot.day_of_week,
    matchingSlot.start_time,
    matchingSlot.end_time
  );
  if (!times) {
    return { ok: false, error: "That slot has an invalid duration." };
  }

  const { data: bookingData, error } = await supabase
    .from("lesson_bookings")
    .insert({
      student_id: user.id,
      tutor_id: tutor.id,
      subject,
      curriculum,
      lesson_format: formatInput === "Group" ? "group" : "individual",
      scheduled_start: times.start,
      scheduled_end: times.end,
      agreed_fee_usd: Number(tutor.hourly_rate_usd),
      platform_commission_usd: 0,
      status: "confirmed",
      slot_label: slot,
      timezone: tutor.timezone || "Africa/Harare",
    })
    .select("id, room_token")
    .single();

  if (error) {
    if (error.code === "23P01") {
      return {
        ok: false,
        code: "SLOT_TAKEN",
        error: "Someone just booked that slot. Please choose another time.",
      };
    }
    return {
      ok: false,
      error: "We could not create the booking. Please try again.",
    };
  }

  const admin = createSupabaseAdminClient();
  if (admin && bookingData) {
    await admin.from("lesson_attendance").insert({
      booking_id: bookingData.id,
      attendance_status: "scheduled",
    });
  }

  revalidatePath("/tutor");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Booking confirmed.",
    data: {
      bookingId: bookingData.id,
      roomToken: bookingData.room_token,
    },
  };
}

export async function checkInLesson(
  formData: FormData
): Promise<ActionState> {
  const roomToken = safeText(formData.get("roomToken"), 120);
  if (!roomToken) return { ok: false, error: "Missing classroom token." };

  const { user, booking, isStudent, isTutor } = await loadBooking(roomToken);
  if (!user) return AUTH_REQUIRED;
  if (!booking) {
    return {
      ok: false,
      error: "Classroom not found or you do not have access to this lesson.",
    };
  }
  if (!isStudent && !isTutor) {
    return { ok: false, error: "You are not a participant in this lesson." };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NOT_CONFIGURED;

  const now = new Date().toISOString();
  const { error } = await admin.from("lesson_attendance").upsert(
    {
      booking_id: booking.id,
      attendance_status: "present",
      ...(isStudent
        ? { student_joined_at: now }
        : { tutor_joined_at: now }),
    },
    { onConflict: "booking_id" }
  );

  if (error) {
    return { ok: false, error: "We could not record attendance. Try again." };
  }

  return {
    ok: true,
    message: "Attendance recorded.",
    data: { role: isStudent ? "student" : "tutor", checkedInAt: now },
  };
}

export async function completeLesson(
  formData: FormData
): Promise<ActionState> {
  const roomToken = safeText(formData.get("roomToken"), 120);
  if (!roomToken) return { ok: false, error: "Missing classroom token." };

  const { user, booking, isStudent, isTutor } = await loadBooking(roomToken);
  if (!user) return AUTH_REQUIRED;
  if (!booking) {
    return {
      ok: false,
      error: "Classroom not found or you do not have access to this lesson.",
    };
  }
  if (!isStudent && !isTutor) {
    return { ok: false, error: "You are not a participant in this lesson." };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NOT_CONFIGURED;

  const now = new Date();
  const durationMinutes = Math.min(
    240,
    Math.max(
      0,
      Math.round(
        (now.getTime() - new Date(booking.scheduled_start).getTime()) / 60000
      )
    )
  );

  const { error: bookingError } = await admin
    .from("lesson_bookings")
    .update({ status: "completed" })
    .eq("id", booking.id);
  if (bookingError) {
    return { ok: false, error: "We could not complete the lesson." };
  }

  await admin.from("lesson_attendance").upsert(
    {
      booking_id: booking.id,
      attendance_status: "present",
      completion_confirmed: true,
      actual_departure_at: now.toISOString(),
      duration_minutes: durationMinutes,
    },
    { onConflict: "booking_id" }
  );

  const { error: rewardError } = await admin.rpc("award_reward", {
    _student_id: booking.student_id,
    _activity_type: "completed_tutoring_lesson",
    _reference_id: booking.id,
  });

  revalidatePath("/dashboard");
  revalidatePath("/portal/parent");

  return {
    ok: true,
    message: rewardError
      ? "Lesson completed."
      : "Lesson completed. The student earned 10 Info Hub Rewards points.",
    data: { rewarded: !rewardError },
  };
}

export async function submitReview(
  formData: FormData
): Promise<ActionState> {
  const roomToken = safeText(formData.get("roomToken"), 120);
  const rating = Number(formData.get("rating"));
  const comment = safeText(formData.get("comment"), 2000);

  if (!roomToken) return { ok: false, error: "Missing classroom token." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "Choose a rating from 1 to 5 stars." };
  }

  const { supabase, user, booking, isStudent } = await loadBooking(roomToken);
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;
  if (!booking || !isStudent) {
    return { ok: false, error: "Only the student can review this lesson." };
  }
  if (booking.status !== "completed") {
    return { ok: false, error: "Reviews open after the lesson is completed." };
  }

  const { error } = await supabase.from("tutor_reviews").insert({
    booking_id: booking.id,
    student_id: user.id,
    tutor_id: booking.tutor_id,
    rating,
    comment: comment || null,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "You have already reviewed this lesson." };
    }
    return { ok: false, error: "We could not save your review." };
  }

  revalidatePath("/tutor");
  return { ok: true, message: "Thank you for your review." };
}
