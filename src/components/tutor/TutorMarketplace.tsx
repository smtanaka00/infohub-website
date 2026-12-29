"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Star,
  Calendar,
  Video,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import type { TutorView } from "@/lib/data/tutors";
import { createBooking } from "@/app/actions/booking";
import type { ActionState } from "@/lib/actions/types";
import { Badge } from "@/components/ui/Badge";

const CURRICULA = ["All", "ZIMSEC", "Cambridge", "IB", "University"] as const;

interface TutorMarketplaceProps {
  tutors: TutorView[];
  signedIn: boolean;
}

/**
 * Interactive 0%-commission Tutor Marketplace. Browsing works from the live
 * directory (with a static fallback); booking is persisted to
 * `lesson_bookings` and the database exclusion constraint prevents
 * double-booking across students.
 */
export function TutorMarketplace({ tutors, signedIn }: TutorMarketplaceProps) {
  const [query, setQuery] = useState("");
  const [curriculum, setCurriculum] = useState<string>("All");
  const [subject, setSubject] = useState<string>("All");
  const [maxRate, setMaxRate] = useState<number>(25);

  const [selectedTutor, setSelectedTutor] = useState<TutorView | null>(null);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [selectedFormat, setSelectedFormat] = useState<"Individual" | "Group">(
    "Individual"
  );
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedCurriculum, setSelectedCurriculum] = useState("");
  const [bookedSlots, setBookedSlots] = useState<Record<string, string[]>>({});
  const [confirmedRoomToken, setConfirmedRoomToken] = useState<string | null>(
    null
  );
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const subjects = useMemo(
    () => Array.from(new Set(tutors.flatMap((tutor) => tutor.subjects))).sort(),
    [tutors]
  );

  const filtered = useMemo(() => {
    const normalised = query.trim().toLowerCase();
    return tutors.filter((tutor) => {
      if (
        curriculum !== "All" &&
        !tutor.curricula.includes(
          curriculum as TutorView["curricula"][number]
        )
      ) {
        return false;
      }
      if (subject !== "All" && !tutor.subjects.includes(subject)) return false;
      if (tutor.hourlyRateUsd > maxRate) return false;
      if (!normalised) return true;
      return (
        tutor.name.toLowerCase().includes(normalised) ||
        tutor.bio.toLowerCase().includes(normalised) ||
        tutor.subjects.some((item) =>
          item.toLowerCase().includes(normalised)
        ) ||
        tutor.location.toLowerCase().includes(normalised)
      );
    });
  }, [tutors, query, curriculum, subject, maxRate]);

  const firstFreeSlot = (tutor: TutorView) => {
    const taken = bookedSlots[tutor.id] ?? [];
    return tutor.availableSlots.find((slot) => !taken.includes(slot)) ?? "";
  };

  const openBooking = (tutor: TutorView) => {
    setSelectedTutor(tutor);
    setSelectedFormat(tutor.formats[0] ?? "Individual");
    setSelectedSubject(tutor.subjects[0] ?? "");
    setSelectedCurriculum(tutor.curricula[0] ?? "");
    setSelectedSlot(firstFreeSlot(tutor));
    setConfirmedRoomToken(null);
    setResult(null);
  };

  const confirmBooking = () => {
    if (!selectedTutor || !selectedSlot) return;

    const formData = new FormData();
    formData.set("tutorSlug", selectedTutor.id);
    formData.set("slot", selectedSlot);
    formData.set("format", selectedFormat);
    formData.set("subject", selectedSubject);
    formData.set("curriculum", selectedCurriculum);

    startTransition(async () => {
      const response = await createBooking(formData);
      setResult(response);

      if (response.ok && response.data?.roomToken) {
        setBookedSlots((previous) => ({
          ...previous,
          [selectedTutor.id]: [
            ...(previous[selectedTutor.id] ?? []),
            selectedSlot,
          ],
        }));
        setConfirmedRoomToken(String(response.data.roomToken));
      } else if (response.code === "SLOT_TAKEN") {
        setBookedSlots((previous) => ({
          ...previous,
          [selectedTutor.id]: [
            ...(previous[selectedTutor.id] ?? []),
            selectedSlot,
          ],
        }));
        setSelectedSlot(firstFreeSlot(selectedTutor));
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search subject, tutor, or city..."
              aria-label="Search tutors"
              className="w-full rounded-xl border border-line bg-canvas py-2.5 pr-4 pl-10 text-base text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none lg:text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={curriculum}
              onChange={(event) => setCurriculum(event.target.value)}
              aria-label="Filter by curriculum"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              {CURRICULA.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Curricula" : item}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              aria-label="Filter by subject"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              <option value="All">All Subjects</option>
              {subjects.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-center md:col-span-2">
            <label
              htmlFor="max-rate"
              className="font-mono text-xs text-ink-muted"
            >
              Max: ${maxRate}/hr
            </label>
            <input
              id="max-rate"
              type="range"
              min={5}
              max={30}
              step={1}
              value={maxRate}
              onChange={(event) => setMaxRate(Number(event.target.value))}
              className="mt-1 accent-primary"
            />
          </div>
        </div>
      </div>

      {/* Tutor Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <p className="font-display text-lg font-bold text-ink">
            No tutors match those filters
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Try a broader subject, curriculum or hourly rate.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((tutor) => {
            const taken = bookedSlots[tutor.id] ?? [];
            return (
              <article
                key={tutor.id}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl font-bold text-ink">
                          {tutor.name}
                        </h3>
                        {tutor.verified && (
                          <Badge variant="primary">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-ink-muted">
                        {tutor.location} · {tutor.languages.join(", ")}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-display text-2xl font-extrabold text-primary-text">
                        ${tutor.hourlyRateUsd}
                        <span className="text-xs font-normal text-ink-muted">
                          /hr
                        </span>
                      </p>
                      <p className="font-mono text-[11px] text-secondary-text">
                        0% Info Hub fee
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tutor.curricula.map((item) => (
                      <Badge key={item} variant="neutral">
                        {item}
                      </Badge>
                    ))}
                    {tutor.subjects.map((item) => (
                      <Badge key={item} variant="accent">
                        {item}
                      </Badge>
                    ))}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {tutor.bio}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <div className="flex items-center gap-3 font-mono text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      <Star className="h-3.5 w-3.5 fill-accent text-accent-strong" />
                      {tutor.rating > 0 ? tutor.rating.toFixed(1) : "New"}
                    </span>
                    <span>· {tutor.completedLessons} lessons</span>
                    {taken.length > 0 && (
                      <span className="text-secondary-text">
                        · {taken.length} booked
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openBooking(tutor)}
                    disabled={!tutor.acceptingBookings}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Calendar className="h-4 w-4" />
                    {tutor.acceptingBookings ? "Book Lesson" : "Not accepting"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedTutor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="primary">0% Commission Booking</Badge>
                <h2
                  id="booking-modal-title"
                  className="mt-2 font-display text-2xl font-bold text-ink"
                >
                  Book {selectedTutor.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTutor(null)}
                aria-label="Close booking dialog"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg p-1.5 text-ink-muted hover:bg-canvas-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmedRoomToken ? (
              <div className="mt-5 space-y-4 rounded-xl border border-primary/30 bg-primary-soft p-5">
                <div className="flex items-center gap-2 text-primary-text">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-display text-lg font-bold">
                    Booking Confirmed ({selectedSlot})
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-on-soft">
                  Slot locked to prevent double-booking. The lesson fee ($
                  {selectedTutor.hourlyRateUsd}) goes 100% to{" "}
                  {selectedTutor.name}. Your private booking-linked classroom is
                  ready:
                </p>
                <Link
                  href={`/classroom/${confirmedRoomToken}`}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  <Video className="h-4 w-4" />
                  Enter Embedded Classroom
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-canvas-muted"
                >
                  View in Dashboard
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {!signedIn && (
                  <p className="rounded-xl border border-accent/50 bg-accent-soft p-3 text-xs text-ink">
                    You can choose a slot now, but you will need to{" "}
                    <Link href="/login" className="font-semibold underline">
                      sign in
                    </Link>{" "}
                    or{" "}
                    <Link href="/register" className="font-semibold underline">
                      create a free account
                    </Link>{" "}
                    to confirm the booking.
                  </p>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="booking-subject"
                      className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Subject
                    </label>
                    <select
                      id="booking-subject"
                      value={selectedSubject}
                      onChange={(event) =>
                        setSelectedSubject(event.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
                    >
                      {selectedTutor.subjects.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="booking-curriculum"
                      className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Curriculum
                    </label>
                    <select
                      id="booking-curriculum"
                      value={selectedCurriculum}
                      onChange={(event) =>
                        setSelectedCurriculum(event.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
                    >
                      {selectedTutor.curricula.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Select Available Time Slot
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {selectedTutor.availableSlots.map((slot) => {
                      const isTaken = (
                        bookedSlots[selectedTutor.id] ?? []
                      ).includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isTaken}
                          onClick={() => setSelectedSlot(slot)}
                          className={`min-h-11 rounded-xl border px-3 py-2 font-mono text-xs font-medium transition-colors ${
                            isTaken
                              ? "cursor-not-allowed border-line bg-canvas-muted text-ink-muted line-through opacity-60"
                              : isSelected
                                ? "border-primary bg-primary text-white"
                                : "border-line bg-canvas text-ink hover:bg-canvas-muted"
                          }`}
                        >
                          {isTaken ? `${slot} (Booked)` : slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Lesson Format
                  </p>
                  <div className="mt-2 flex gap-2">
                    {selectedTutor.formats.map((format) => (
                      <button
                        key={format}
                        type="button"
                        onClick={() => setSelectedFormat(format)}
                        className={`min-h-11 rounded-xl border px-4 py-2 text-xs font-semibold ${
                          selectedFormat === format
                            ? "border-primary bg-primary-soft text-primary-on-soft"
                            : "border-line bg-canvas text-ink-muted"
                        }`}
                      >
                        {format}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-canvas p-3.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Tutor Lesson Fee</span>
                    <span className="font-mono font-semibold text-ink">
                      ${selectedTutor.hourlyRateUsd}.00
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-ink-muted">Info Hub Commission</span>
                    <span className="font-mono font-semibold text-primary-text">
                      $0.00 (0%)
                    </span>
                  </div>
                </div>

                {result?.error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
                  >
                    {result.error}
                    {result.code === "AUTH" && (
                      <span className="mt-2 block">
                        <Link
                          href="/login"
                          className="font-semibold underline"
                        >
                          Sign in
                        </Link>{" "}
                        ·{" "}
                        <Link
                          href="/register"
                          className="font-semibold underline"
                        >
                          Create an account
                        </Link>
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!selectedSlot || pending}
                  onClick={confirmBooking}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
                >
                  {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {pending
                    ? "Confirming..."
                    : "Confirm Booking & Generate Classroom"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
