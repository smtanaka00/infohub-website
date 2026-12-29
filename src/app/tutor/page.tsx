import { Suspense } from "react";
import { CheckCircle2, Video, ShieldCheck, Award } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { TutorMarketplace } from "@/components/tutor/TutorMarketplace";
import { getTutorListings } from "@/lib/data/tutors";
import { getSessionUser } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "0% Commission Tutoring Marketplace",
  description:
    "Find verified ZIMSEC, Cambridge, IB, and university tutors. Student and tutor registration is free, Info Hub charges 0% commission, and 100% of the lesson fee belongs to the tutor.",
  path: "/tutor",
});

async function TutorMarketplaceSection() {
  const [tutors, user] = await Promise.all([
    getTutorListings(),
    getSessionUser(),
  ]);

  return (
    <section className="mt-14">
      <div className="mb-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-secondary-text">
          Verified Tutors
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold text-ink">
          Search & book a lesson
        </h2>
      </div>
      <TutorMarketplace tutors={tutors} signedIn={Boolean(user)} />
    </section>
  );
}

export default function TutorPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="0% Commission Tutoring Marketplace"
        description="Find verified ZIMSEC, Cambridge, IB, and university tutors. Student and tutor registration is free, Info Hub charges 0% commission, and 100% of the lesson fee belongs to the tutor."
        path="/tutor"
        type="CollectionPage"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Info Hub Tutor Marketplace",
          description:
            "Verified ZIMSEC, Cambridge, IB, and university tutors with 0% Info Hub commission and 100% of the lesson fee paid to the tutor.",
          serviceType: "Tutoring",
          provider: {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
          },
          areaServed: { "@type": "Country", name: "Zimbabwe" },
        }}
      />

      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <Badge variant="secondary">0% Commission · 100% To Tutor</Badge>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
            Info Hub Tutor Marketplace
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">
            Connecting Zimbabwean students with verified subject specialists
            across ZIMSEC, Cambridge International, IB, and university-level
            courses. Registration is free for both students and tutors.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/register" variant="primary">
              Apply as a Tutor
            </ButtonLink>
            <ButtonLink href="/register" variant="secondary">
              Register as a Student
            </ButtonLink>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 lg:col-span-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
            Initial Marketplace Arrangement
          </h2>
          <dl className="mt-4 divide-y divide-line text-sm">
            {[
              ["Student Registration", "Free"],
              ["Tutor Registration & Profile", "Free"],
              ["Info Hub Commission", "0%"],
              ["Tutor's Agreed Lesson Fee", "100% to Tutor"],
              ["Info Hub Booking / Payout Fee", "$0"],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between py-3">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="font-mono font-semibold text-primary-text">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Interactive Tutor Search & Booking */}
      <Suspense
        fallback={
          <div className="mt-14 rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
            Loading verified tutors…
          </div>
        }
      >
        <TutorMarketplaceSection />
      </Suspense>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Tutors & Curricula",
            desc: "Every tutor submits academic qualifications and references before appearing in search across ZIMSEC, Cambridge, IB, and University levels.",
          },
          {
            icon: Video,
            title: "Integrated Online Classrooms",
            desc: "Lessons run inside Info Hub with booking-linked access, attendance tracking, and reconnection support for limited bandwidth.",
          },
          {
            icon: Award,
            title: "Attendance & Info Hub Rewards",
            desc: "Completed lessons and 4-week attendance streaks earn Info Hub Rewards points redeemable for workshops, study packs, and priority access.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-line bg-surface p-6"
            >
              <Icon className="h-6 w-6 text-primary-text" />
              <h3 className="mt-4 font-display text-xl font-bold text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-canvas-muted p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-text" />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Transparent EcoCash USD Payments (Phase 4 Rollout)
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Automated lesson payments and direct-to-tutor EcoCash USD payouts
              are being integrated with full provider verification. Any
              third-party gateway fees are transparently disclosed upfront—Info
              Hub never takes a cut.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
