"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  saveAvailability,
  savePayoutDestination,
  saveTutorProfile,
} from "@/app/actions/tutor";
import type { ActionState } from "@/lib/actions/types";
import type { TutorOnboardingData } from "@/lib/data/tutor-onboarding";

const CURRICULA = ["ZIMSEC", "Cambridge", "IB", "University"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Slot {
  day_of_week: number;
  start_time: string;
  end_time: string;
}

export function TutorOnboardingView({
  data,
  userName,
}: {
  data: TutorOnboardingData;
  userName: string;
}) {
  const router = useRouter();
  const [subjects, setSubjects] = useState(
    data.profile?.subjects.join(", ") ?? ""
  );
  const [curricula, setCurricula] = useState<string[]>(
    data.profile?.curricula ?? ["ZIMSEC"]
  );
  const [levels, setLevels] = useState(
    data.profile?.academic_levels.join(", ") ?? "O-Level, A-Level"
  );
  const [rate, setRate] = useState(
    String(data.profile?.hourly_rate_usd ?? 12)
  );
  const [bio, setBio] = useState(data.profile?.bio ?? "");
  const [qualifications, setQualifications] = useState(
    data.profile?.qualifications_summary ?? ""
  );
  const [slots, setSlots] = useState<Slot[]>(
    data.availability.length > 0
      ? data.availability.map((slot) => ({
          day_of_week: slot.day_of_week,
          start_time: slot.start_time.slice(0, 5),
          end_time: slot.end_time.slice(0, 5),
        }))
      : [{ day_of_week: 2, start_time: "15:00", end_time: "16:00" }]
  );
  const [walletNumber, setWalletNumber] = useState(
    data.payout?.wallet_number ?? ""
  );
  const [accountHolder, setAccountHolder] = useState(
    data.payout?.account_holder_name ?? ""
  );

  const [profileResult, setProfileResult] = useState<ActionState | null>(null);
  const [availabilityResult, setAvailabilityResult] =
    useState<ActionState | null>(null);
  const [payoutResult, setPayoutResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const status = data.profile?.verification_status ?? "not submitted";

  const toggleCurriculum = (item: string) => {
    setCurricula((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  };

  const submitProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("subjects", subjects);
    formData.set("curricula", curricula.join(", "));
    formData.set("levels", levels);
    formData.set("rate", rate);
    formData.set("bio", bio);
    formData.set("qualifications", qualifications);
    startTransition(async () => {
      const response = await saveTutorProfile(formData);
      setProfileResult(response);
      if (response.ok) router.refresh();
    });
  };

  const submitAvailability = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("slots", JSON.stringify(slots));
    startTransition(async () => {
      const response = await saveAvailability(formData);
      setAvailabilityResult(response);
      if (response.ok) router.refresh();
    });
  };

  const submitPayout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("walletNumber", walletNumber);
    formData.set("accountHolder", accountHolder);
    startTransition(async () => {
      const response = await savePayoutDestination(formData);
      setPayoutResult(response);
      if (response.ok) router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="text-sm">
          <p className="font-semibold text-ink">{userName}</p>
          <p className="text-xs text-ink-muted">
            {data.profile
              ? "Tutor profile submitted"
              : "Complete the profile to apply"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              status === "verified"
                ? "primary"
                : status === "rejected"
                  ? "warning"
                  : "neutral"
            }
          >
            {status.replaceAll("_", " ")}
          </Badge>
          {status === "verified" && (
            <Link
              href="/tutor"
              className="text-xs font-semibold text-primary-text hover:underline"
            >
              View marketplace
            </Link>
          )}
        </div>
      </div>

      {status === "pending" && (
        <div className="rounded-xl border border-accent/50 bg-accent-soft p-3.5 text-xs text-ink">
          Your profile is pending Info Hub verification. You can complete
          availability and payout details now; your listing appears publicly
          after approval.
        </div>
      )}
      {status === "rejected" && (
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs text-danger">
          Your tutor application was not approved. Email info@infohubzim.org if
          you would like to appeal.
        </div>
      )}

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">
          Tutor profile
        </h2>
        <form onSubmit={submitProfile} className="mt-4 space-y-4">
          {profileResult?.message && (
            <div className="rounded-xl border border-primary/30 bg-primary-soft p-3 text-xs text-ink-on-soft">
              {profileResult.message}
            </div>
          )}
          {profileResult?.error && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger">
              {profileResult.error}
            </div>
          )}
          <div>
            <label htmlFor="tutor-subjects" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Subjects (comma-separated)
            </label>
            <input
              id="tutor-subjects"
              type="text"
              required
              value={subjects}
              onChange={(event) => setSubjects(event.target.value)}
              placeholder="Mathematics, Physics"
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Curricula
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CURRICULA.map((item) => (
                <label
                  key={item}
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink"
                >
                  <input
                    type="checkbox"
                    checked={curricula.includes(item)}
                    onChange={() => toggleCurriculum(item)}
                    className="h-4 w-4 accent-primary"
                  />
                  {item}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tutor-levels" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Academic levels (comma-separated)
              </label>
              <input
                id="tutor-levels"
                type="text"
                required
                value={levels}
                onChange={(event) => setLevels(event.target.value)}
                placeholder="O-Level, A-Level"
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
              />
            </div>
            <div>
              <label htmlFor="tutor-rate" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Hourly rate (USD)
              </label>
              <input
                id="tutor-rate"
                type="number"
                min={0}
                max={500}
                step={1}
                required
                value={rate}
                onChange={(event) => setRate(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
              />
              <p className="mt-1 text-[11px] text-ink-muted">
                0% Info Hub commission — you keep 100% of this fee.
              </p>
            </div>
          </div>
          <div>
            <label htmlFor="tutor-bio" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Bio
            </label>
            <textarea
              id="tutor-bio"
              rows={3}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Teaching approach, experience and results..."
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas p-3.5 text-base text-ink lg:text-sm"
            />
          </div>
          <div>
            <label htmlFor="tutor-qualifications" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Qualifications summary
            </label>
            <textarea
              id="tutor-qualifications"
              rows={2}
              value={qualifications}
              onChange={(event) => setQualifications(event.target.value)}
              placeholder="Degrees, teaching certificates, references..."
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas p-3.5 text-base text-ink lg:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save profile
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">
          Weekly availability
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Students can book these recurring slots. Double-booking is prevented
          by the database.
        </p>
        <form onSubmit={submitAvailability} className="mt-4 space-y-3">
          {availabilityResult?.message && (
            <div className="rounded-xl border border-primary/30 bg-primary-soft p-3 text-xs text-ink-on-soft">
              {availabilityResult.message}
            </div>
          )}
          {availabilityResult?.error && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger">
              {availabilityResult.error}
            </div>
          )}
          {slots.map((slot, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <select
                aria-label={`Day for slot ${index + 1}`}
                value={slot.day_of_week}
                onChange={(event) =>
                  setSlots((previous) =>
                    previous.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, day_of_week: Number(event.target.value) }
                        : item
                    )
                  )
                }
                className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink lg:text-sm"
              >
                {DAYS.map((day, dayIndex) => (
                  <option key={day} value={dayIndex}>
                    {day}
                  </option>
                ))}
              </select>
              <input
                type="time"
                aria-label={`Start time for slot ${index + 1}`}
                value={slot.start_time}
                onChange={(event) =>
                  setSlots((previous) =>
                    previous.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, start_time: event.target.value }
                        : item
                    )
                  )
                }
                className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink lg:text-sm"
              />
              <input
                type="time"
                aria-label={`End time for slot ${index + 1}`}
                value={slot.end_time}
                onChange={(event) =>
                  setSlots((previous) =>
                    previous.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, end_time: event.target.value }
                        : item
                    )
                  )
                }
                className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink lg:text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setSlots((previous) =>
                    previous.filter((_, itemIndex) => itemIndex !== index)
                  )
                }
                aria-label={`Remove slot ${index + 1}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line text-ink-muted hover:bg-canvas-muted"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setSlots((previous) => [
                  ...previous,
                  { day_of_week: 2, start_time: "15:00", end_time: "16:00" },
                ])
              }
              disabled={slots.length >= 20}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink hover:bg-canvas-muted disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add slot
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save availability
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-xl font-bold text-ink">
          EcoCash payout destination
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Finance verifies this wallet before any payout. Lesson fees are paid
          100% to you.
        </p>
        <form onSubmit={submitPayout} className="mt-4 space-y-3">
          {payoutResult?.message && (
            <div className="rounded-xl border border-primary/30 bg-primary-soft p-3 text-xs text-ink-on-soft">
              {payoutResult.message}
            </div>
          )}
          {payoutResult?.error && (
            <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger">
              {payoutResult.error}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="payout-wallet" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                EcoCash wallet number
              </label>
              <input
                id="payout-wallet"
                type="tel"
                required
                value={walletNumber}
                onChange={(event) => setWalletNumber(event.target.value)}
                placeholder="+263 7..."
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
              />
            </div>
            <div>
              <label htmlFor="payout-holder" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Account holder name
              </label>
              <input
                id="payout-holder"
                type="text"
                value={accountHolder}
                onChange={(event) => setAccountHolder(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
              />
            </div>
          </div>
          {data.payout && (
            <p className="text-xs text-ink-muted">
              Saved wallet: {data.payout.wallet_number} ·{" "}
              {data.payout.verification_status}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save payout destination
          </button>
        </form>
      </section>

      {data.profile?.verification_status === "verified" && (
        <p className="flex items-center gap-2 text-xs text-primary-text">
          <CheckCircle2 className="h-4 w-4" />
          Your profile is live. Students can now book your available slots.
        </p>
      )}
    </div>
  );
}
