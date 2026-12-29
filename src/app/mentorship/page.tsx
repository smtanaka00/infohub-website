import { Lock, BookOpen, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "Mentorship & Learning Portal",
  description:
    "Structured mentorship cohorts (Raising Achievers, Pre-University Coaching, Gap Year to Greatness, Opportunity Readiness) and the restricted Paid Mentorship Learning Portal.",
  path: "/mentorship",
});

const PROGRAMMES = [
  {
    name: "Info Hub Student Mentorship",
    cohort: "Form 3 – Form 6",
    desc: "Academic habits, subject selection, early career awareness, and study accountability.",
  },
  {
    name: "Raising Achievers",
    cohort: "High-Potential Secondary",
    desc: "Leadership, public speaking, and early scholarship readiness for driven students.",
  },
  {
    name: "Pre-University Coaching",
    cohort: "A-Level & School Leavers",
    desc: "University shortlisting, personal statements, and transition to global or local degrees.",
  },
  {
    name: "Gap Year to Greatness",
    cohort: "Gap Year Students",
    desc: "Turning a gap year into measurable projects, internships, and funded admissions.",
  },
  {
    name: "Opportunity Readiness",
    cohort: "University & Graduates",
    desc: "Fellowship applications, CV positioning, and postgraduate scholarship prep.",
  },
];

export default function MentorshipPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Mentorship & Learning Portal"
        description="Structured mentorship cohorts (Raising Achievers, Pre-University Coaching, Gap Year to Greatness, Opportunity Readiness) and the restricted Paid Mentorship Learning Portal."
        path="/mentorship"
        type="CollectionPage"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Info Hub mentorship programmes",
          itemListElement: PROGRAMMES.map((programme, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Course",
              name: programme.name,
              description: programme.desc,
              educationalLevel: programme.cohort,
              provider: {
                "@type": "Organization",
                name: SITE_NAME,
                url: SITE_URL,
              },
            },
          })),
        }}
      />

      <div className="max-w-3xl">
        <Badge variant="accent">Mentorship & Learning Portal</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Structured cohorts. Real mentor feedback.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Our mentorship programmes guide students from Form 3 through
          postgraduate applications with clear milestones, workshops, and
          accountability.
        </p>
      </div>

      {/* Restricted LMS Notice */}
      <div className="mt-8 rounded-2xl border border-primary/25 bg-primary-soft p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary-text" />
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Student Learning Portal (Paid Mentorship LMS)
              </h2>
              <p className="mt-1 text-sm text-ink-on-soft">
                Access to the Learning Portal—modules, downloadable worksheets,
                assignments, mentor feedback, and certificates—is restricted
                strictly to students actively enrolled in an approved, paid Info
                Hub mentorship programme.
              </p>
            </div>
          </div>
          <ButtonLink href="/contact" variant="primary" className="shrink-0">
            Enquire to Enrol
          </ButtonLink>
        </div>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PROGRAMMES.map((prog) => (
          <div
            key={prog.name}
            className="rounded-2xl border border-line bg-surface p-6"
          >
            <Badge variant="neutral">{prog.cohort}</Badge>
            <h3 className="mt-3 font-display text-xl font-bold text-ink">
              {prog.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {prog.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-secondary-text">
          <BookOpen className="h-4 w-4" />
          Inside the Learning Portal
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            "Cohort dashboard with modules, deadlines & calendar",
            "Typed, PDF, Word & image assignment submissions",
            "Version-preserved resubmissions & mentor grading",
            "Private safeguarded 1-to-1 mentor feedback & certificates",
          ].map((feat) => (
            <div key={feat} className="flex items-center gap-2.5 text-sm text-ink">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-text" />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
