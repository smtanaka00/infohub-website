"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Star,
  Wifi,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  checkInLesson,
  completeLesson,
  submitReview,
} from "@/app/actions/booking";
import type { ActionState } from "@/lib/actions/types";

export interface ClassroomBookingView {
  id: string;
  subject: string;
  curriculum: string;
  lessonFormat: string;
  status: string;
  scheduledStart: string;
  scheduledEnd: string;
  slotLabel: string | null;
  roomToken: string;
}

export interface ClassroomAttendanceView {
  status: string;
  completionConfirmed: boolean;
  studentJoinedAt: string | null;
  tutorJoinedAt: string | null;
  durationMinutes: number | null;
}

export interface ClassroomReviewView {
  rating: number;
  comment: string | null;
}

export interface ClassroomViewProps {
  roomToken: string;
  signedIn: boolean;
  configured: boolean;
  booking: ClassroomBookingView | null;
  studentName: string | null;
  tutorName: string | null;
  attendance: ClassroomAttendanceView | null;
  review: ClassroomReviewView | null;
  isStudent: boolean;
  isTutor: boolean;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-ZW", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Harare",
  });
}

/**
 * Booking-linked classroom with persisted attendance, completion, reward
 * awarding and completed-lesson-only reviews. The room token is a random
 * database value, not a guessable slug.
 */
export function ClassroomView({
  roomToken,
  signedIn,
  configured,
  booking,
  studentName,
  tutorName,
  attendance,
  review,
  isStudent,
  isTutor,
}: ClassroomViewProps) {
  const initialJoinedAt = isStudent
    ? attendance?.studentJoinedAt ?? null
    : isTutor
      ? attendance?.tutorJoinedAt ?? null
      : attendance?.studentJoinedAt ?? attendance?.tutorJoinedAt ?? null;

  const [checkedInAt, setCheckedInAt] = useState<string | null>(
    initialJoinedAt
  );
  const [completed, setCompleted] = useState(
    booking?.status === "completed" || attendance?.completionConfirmed === true
  );
  const [reviewState, setReviewState] = useState<ClassroomReviewView | null>(
    review
  );
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!checkedInAt || completed) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [checkedInAt, completed]);

  if (!configured) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
        The classroom backend is not configured yet. Add the Supabase
        environment variables to enable live lessons.
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-primary-text" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          Sign in to enter this classroom
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Classrooms are private to the booked student and tutor.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-primary-text" />
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          Classroom unavailable
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          This room does not exist, or your account is not a participant in the
          booking.
        </p>
        <Link
          href="/tutor"
          className="mt-5 inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas-muted"
        >
          Back to Tutor Marketplace
        </Link>
      </div>
    );
  }

  const elapsedSeconds =
    checkedInAt && now
      ? Math.max(
          0,
          Math.floor((now - new Date(checkedInAt).getTime()) / 1000)
        )
      : 0;
  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const seconds = String(elapsedSeconds % 60).padStart(2, "0");
  const jitsiRoom = `infohub-zw-${roomToken.replace(/[^a-zA-Z0-9-]/g, "")}`;
  const jitsiSrc = `https://meet.jit.si/${jitsiRoom}#config.prejoinPageEnabled=true&config.startWithVideoMuted=true`;

  const handleCheckIn = () => {
    const formData = new FormData();
    formData.set("roomToken", roomToken);
    startTransition(async () => {
      const response = await checkInLesson(formData);
      setResult(response);
      if (response.ok) {
        setCheckedInAt(
          String(response.data?.checkedInAt ?? new Date().toISOString())
        );
      }
    });
  };

  const handleComplete = () => {
    const formData = new FormData();
    formData.set("roomToken", roomToken);
    startTransition(async () => {
      const response = await completeLesson(formData);
      setResult(response);
      if (response.ok) setCompleted(true);
    });
  };

  const handleReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("roomToken", roomToken);
    formData.set("rating", rating);
    formData.set("comment", comment);
    startTransition(async () => {
      const response = await submitReview(formData);
      setResult(response);
      if (response.ok) {
        setReviewState({ rating: Number(rating), comment: comment || null });
        setComment("");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <Link
            href="/tutor"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-text hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Tutor Marketplace
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
              Info Hub Classroom
            </h1>
            <Badge variant="primary">Booking-Linked Session</Badge>
          </div>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            Room Token: {jitsiRoom}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink">
            <Clock className="h-4 w-4 text-secondary-text" />
            <span>
              {minutes}:{seconds}
            </span>
          </div>

          {completed ? (
            <Badge variant="primary">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Completed
            </Badge>
          ) : !checkedInAt ? (
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={pending || (!isStudent && !isTutor)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Record Attendance Check-In
            </button>
          ) : (
            <button
              type="button"
              onClick={handleComplete}
              disabled={pending || (!isStudent && !isTutor)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-secondary px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirm Lesson Completed
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3 rounded-2xl border border-line bg-surface p-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Subject
          </p>
          <p className="mt-1 font-semibold text-ink">
            {booking.subject} · {booking.curriculum}
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Scheduled
          </p>
          <p className="mt-1 text-ink">
            {booking.slotLabel ?? formatDate(booking.scheduledStart)}
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Format
          </p>
          <p className="mt-1 capitalize text-ink">{booking.lessonFormat}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Student
          </p>
          <p className="mt-1 text-ink">{studentName ?? "Student"}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Tutor
          </p>
          <p className="mt-1 text-ink">{tutorName ?? "Info Hub Tutor"}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Status
          </p>
          <p className="mt-1 capitalize text-ink">
            {completed ? "Completed" : booking.status}
          </p>
        </div>
      </div>

      {result?.message && (
        <div className="rounded-xl border border-primary/30 bg-primary-soft p-3.5 text-xs text-ink-on-soft">
          {result.message}
        </div>
      )}
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas-muted p-3.5 text-xs text-ink-muted">
        <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-primary-text" />
        <span>
          <strong className="text-ink">Low-Bandwidth Mode:</strong> Video starts
          muted by default to save mobile data. You can enable audio-only,
          screen sharing, or chat inside the classroom controls.
        </span>
      </div>

      <div className="aspect-video w-full overflow-hidden rounded-2xl border border-line bg-brand-deep shadow-sm">
        <iframe
          title={`Info Hub Classroom ${jitsiRoom}`}
          src={jitsiSrc}
          allow="camera; microphone; fullscreen; display-capture; autoplay"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">
          Lesson Review
        </h2>
        {reviewState ? (
          <div className="mt-3 rounded-xl border border-line bg-canvas p-4">
            <div className="flex items-center gap-1 text-accent-strong">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={`h-4 w-4 ${
                    index < reviewState.rating
                      ? "fill-accent text-accent-strong"
                      : "text-ink-muted"
                  }`}
                />
              ))}
            </div>
            {reviewState.comment && (
              <p className="mt-2 text-sm text-ink">{reviewState.comment}</p>
            )}
            <p className="mt-2 text-xs text-ink-muted">
              Reviews are visible to tutors and Info Hub administrators.
            </p>
          </div>
        ) : isStudent && completed ? (
          <form onSubmit={handleReview} className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="review-rating"
                className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Rating
              </label>
              <select
                id="review-rating"
                value={rating}
                onChange={(event) => setRating(event.target.value)}
                className="mt-1 w-40 rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} star{value === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={2000}
              placeholder="Share how the lesson went (optional)..."
              className="w-full rounded-xl border border-line bg-canvas p-3.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Review
            </button>
          </form>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            {isStudent
              ? "Reviews open after the lesson is marked completed."
              : "The student can leave a review after the lesson is completed."}
          </p>
        )}
      </section>
    </div>
  );
}
