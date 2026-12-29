import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";

export const metadata = buildMetadata({
  title: "Our Mission & Values",
  description:
    "Our mission, vision, and core values: bridging information gaps across Zimbabwe so every student, graduate, and entrepreneur can realise their potential.",
  path: "/about",
});

const VALUES = [
  "Accessibility",
  "Integrity",
  "Empowerment",
  "Inclusivity",
  "Excellence",
  "Collaboration",
  "Accountability",
  "Continuous Learning",
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="About Info Hub Zimbabwe"
        description="Our mission, vision, and core values: bridging information gaps across Zimbabwe so every student, graduate, and entrepreneur can realise their potential."
        path="/about"
        type="AboutPage"
      />

      <div className="max-w-3xl">
        <Badge variant="primary">About Us</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Bridging the Information Gap.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Info Hub Zimbabwe is an Education, Opportunities and Development
          Consultancy committed to making life-changing academic, professional,
          and entrepreneurial information accessible regardless of geography or
          background.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-7">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-secondary-text">
            Our Mission
          </p>
          <p className="mt-3 font-display text-2xl font-bold leading-snug text-ink">
            To bridge information gaps by providing accessible information,
            guidance, mentorship and practical support that enables individuals
            to pursue academic, professional and entrepreneurial opportunities.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-brand-deep p-7 text-white">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            Our Vision
          </p>
          <p className="mt-3 font-display text-2xl font-bold leading-snug text-white">
            A society in which individuals, regardless of their background or
            geographical location, have access to the information and
            opportunities necessary to realise their potential.
          </p>
        </div>
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-surface p-7">
        <h2 className="font-display text-2xl font-bold text-ink">
          Core Values
        </h2>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {VALUES.map((val) => (
            <Badge key={val} variant="neutral">
              {val}
            </Badge>
          ))}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/services" variant="primary">
          Explore Our Services
        </ButtonLink>
        <ButtonLink href="/opportunities" variant="secondary">
          Browse Opportunities Hub
        </ButtonLink>
      </div>
    </div>
  );
}
