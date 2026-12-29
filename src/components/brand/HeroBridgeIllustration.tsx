"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Compass, GraduationCap, Home } from "lucide-react";
import { InfoHubMark } from "@/components/brand/InfoHubLogo";

interface JourneyStep {
  id: string;
  step: string;
  label: string;
  title: string;
  outcome: string;
  metric: string;
  metricSub: string;
  href: string;
  cta: string;
  accent: "primary" | "secondary" | "accent";
  icon: typeof Compass;
}

const ACCENT_STYLES = {
  primary: {
    pill: "bg-primary-soft text-primary-on-soft border-primary/20",
    dot: "bg-primary",
    ring: "ring-primary/25 border-primary/40",
    bar: "bg-primary",
    iconBg: "bg-primary text-white",
  },
  secondary: {
    pill: "bg-secondary-soft text-secondary-on-soft border-secondary/25",
    dot: "bg-secondary",
    ring: "ring-secondary/25 border-secondary/40",
    bar: "bg-secondary",
    iconBg: "bg-secondary text-white",
  },
  accent: {
    pill: "bg-accent-soft text-accent-strong border-accent/40",
    dot: "bg-accent",
    ring: "ring-accent/30 border-accent/50",
    bar: "bg-accent",
    iconBg: "bg-accent text-ink",
  },
} as const;

/**
 * Interactive, story-driven editorial showcase in the Hero that illustrates
 * how Info Hub turns scattered information into real student outcomes.
 */
export function HeroBridgeIllustration({
  universityCountLabel = "1,600+",
}: {
  universityCountLabel?: string;
}) {
  const steps: JourneyStep[] = [
    {
      id: "discover",
      step: "01",
      label: "Discover",
      title: "Find verified scholarships & universities",
      outcome:
        "No more dead links or guesswork—filter open funding and admissions by country, level, and deadline.",
      metric: `${universityCountLabel} Universities`,
      metricSub: "Verified global & Zim pathways",
      href: "/opportunities",
      cta: "Browse Opportunities",
      accent: "primary",
      icon: Compass,
    },
    {
      id: "prepare",
      step: "02",
      label: "Prepare",
      title: "Learn with 0%-commission tutors",
      outcome:
        "Book vetted ZIMSEC, Cambridge & IB tutors via EcoCash USD. Tutors keep 100% of every lesson fee.",
      metric: "0% Platform Fee",
      metricSub: "100% goes directly to tutors",
      href: "/tutor",
      cta: "Find a Tutor",
      accent: "secondary",
      icon: GraduationCap,
    },
    {
      id: "arrive",
      step: "03",
      label: "Arrive",
      title: "Travel safely with Host Families",
      outcome:
        "Need a safe place in Harare or Bulawayo for exams, passports, or interviews? Stay free with vetted hosts.",
      metric: "All 10 Provinces",
      metricSub: "Strictly free volunteer stays",
      href: "/host-families",
      cta: "Explore Host Families",
      accent: "accent",
      icon: Home,
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [paused, steps.length]);

  const active = steps[activeIndex];
  const style = ACCENT_STYLES[active.accent];
  const ActiveIcon = active.icon;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"
    >
      {/* Subtle brand-tinted ambient wash in top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-primary-soft/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-secondary-soft/50 blur-3xl"
      />

      {/* Top story header */}
      <div className="relative flex items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-canvas">
            <InfoHubMark theme="light" className="h-5 w-5" decorative />
          </span>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              The Student Journey
            </p>
            <p className="text-xs font-semibold text-ink">
              From information gap to real offer
            </p>
          </div>
        </div>

        {/* Step selector pills */}
        <div
          className="flex items-center gap-1 rounded-full border border-line bg-canvas p-1"
          role="tablist"
          aria-label="Student journey stages"
        >
          {steps.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setActiveIndex(idx);
                  setPaused(true);
                }}
                className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  isSelected
                    ? "bg-primary text-white shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.step}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Story Stage */}
      <div className="relative mt-4">
        {/* Progress rail */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          {steps.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setPaused(true);
                }}
                className="group text-left focus:outline-none"
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas-muted">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isCurrent
                        ? `${ACCENT_STYLES[item.accent].bar} w-full`
                        : isPast
                          ? "bg-primary/40 w-full"
                          : "w-0"
                    }`}
                  />
                </div>
                <span
                  className={`mt-1.5 block font-mono text-[11px] font-medium transition-colors ${
                    isCurrent
                      ? "text-ink font-semibold"
                      : "text-ink-muted group-hover:text-ink"
                  }`}
                >
                  {item.step} · {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Spotlight Card */}
        <div
          key={active.id}
          className={`infohub-fade-slide rounded-xl border bg-canvas/70 p-4 ring-1 transition-colors ${style.ring}`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs ${style.iconBg}`}
            >
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${style.pill}`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {active.metric}
                </span>
                <span className="font-mono text-[11px] text-ink-muted">
                  {active.metricSub}
                </span>
              </div>

              <h2 className="mt-2.5 font-display text-lg font-bold leading-snug text-ink">
                {active.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {active.outcome}
              </p>

              <Link
                href={active.href}
                className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg text-xs font-semibold text-primary-text hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                {active.cta}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
