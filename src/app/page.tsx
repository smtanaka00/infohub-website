import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  Home,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { HeroBridgeIllustration } from "@/components/brand/HeroBridgeIllustration";
import { buildMetadata } from "@/lib/seo";
import { UNIVERSITY_COUNT } from "@/data/universities-summary";

export const metadata = buildMetadata({
  title: "Info Hub Zimbabwe | Scholarships, Tutoring & Mentorship",
  description:
    "Verified scholarships, 0%-commission ZIMSEC and Cambridge tutoring, mentorship, and free host-family support for Zimbabwean students.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "Zimbabwe scholarships",
    "ZIMSEC tutoring",
    "Cambridge tutoring",
    "university admissions Zimbabwe",
    "student mentorship Zimbabwe",
  ],
});

const ECOSYSTEM_MODULES = [
  {
    tag: "Opportunities Hub",
    title: "Scholarships, Fellowships & Admissions",
    description:
      "Search verified undergraduate, postgraduate, internship, and entrepreneurship opportunities filtered by country, funding, and deadline.",
    href: "/opportunities",
    icon: Compass,
    accent: "primary" as const,
  },
  {
    tag: "0% Commission",
    title: "Info Hub Tutor Marketplace",
    description:
      "Connect with verified ZIMSEC, Cambridge, IB, and university tutors. Tutors keep 100% of their agreed lesson fee.",
    href: "/tutor",
    icon: GraduationCap,
    accent: "secondary" as const,
  },
  {
    tag: "Paid Mentorship LMS",
    title: "Student Learning Portal",
    description:
      "Structured cohorts from Form 3 to Graduates with modules, assignments, mentor feedback, and completion certificates.",
    href: "/mentorship",
    icon: BookOpen,
    accent: "accent" as const,
  },
  {
    tag: "Free & Voluntary",
    title: "Info Hub Host Families",
    description:
      "National volunteer accommodation network across all 10 provinces for students travelling for exams, passports, and university interviews.",
    href: "/host-families",
    icon: Home,
    accent: "primary" as const,
  },
  {
    tag: "Teacher Network",
    title: "Opportunity Champions",
    description:
      "Equipping teachers in rural and underserved schools with scholarship toolkits, career workshops, and confidential student referrals.",
    href: "/champions",
    icon: Users,
    accent: "secondary" as const,
  },
  {
    tag: `${UNIVERSITY_COUNT.toLocaleString()} Universities`,
    title: "University Search & Resources",
    description:
      "Search Zimbabwean, African, Asian, European, UK, USA, Canadian and Australian universities, plus ZIMSEC & Cambridge study guides.",
    href: "/resources",
    icon: Sparkles,
    accent: "neutral" as const,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-line bg-canvas">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <Badge variant="secondary">
              Harare · Bulawayo · Mutare · All 10 Provinces
            </Badge>
            <h1 className="mt-5 font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-extrabold tracking-tight text-ink">
              Turning information into{" "}
              <span className="text-primary-text underline decoration-accent decoration-4 underline-offset-4">
                real opportunities.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">
              Info Hub Zimbabwe is a fast, mobile-first gateway connecting
              students, parents, tutors, teachers, and entrepreneurs to
              verified scholarships, zero-commission tutoring, mentorship, and
              community support.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <ButtonLink href="/opportunities" variant="primary">
                Explore Opportunities
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/tutor" variant="secondary">
                Find a Tutor
              </ButtonLink>
              <ButtonLink href="/universities" variant="ghost">
                Search {UNIVERSITY_COUNT.toLocaleString()} Universities
              </ButtonLink>
            </div>

            <dl className="mt-8 grid max-w-xl grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Tutor Fee
                </dt>
                <dd className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
                  0%
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Universities
                </dt>
                <dd className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
                  {UNIVERSITY_COUNT.toLocaleString()}+
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Coverage
                </dt>
                <dd className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
                  10 Provinces
                </dd>
              </div>
            </dl>
          </div>

          {/* Interactive Story Showcase */}
          <div className="lg:col-span-5">
            <HeroBridgeIllustration
              universityCountLabel={`${UNIVERSITY_COUNT.toLocaleString()}+`}
            />
          </div>
        </div>
      </section>

      {/* Core Ecosystem Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-secondary-text">
              One Integrated Ecosystem
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Built for clarity, speed, and real-world impact.
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary-text hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            View all consultancy services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ECOSYSTEM_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Badge variant={mod.accent}>{mod.tag}</Badge>
                    <Icon className="h-5 w-5 text-ink-muted group-hover:text-primary-text" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-ink group-hover:text-primary-text">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {mod.description}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text">
                  Explore pathway
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
