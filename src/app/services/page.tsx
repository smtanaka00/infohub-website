import { Check } from "lucide-react";
import { SERVICES } from "@/data/site-content";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "Study Abroad & Scholarship Consultancy",
  description:
    "University admissions, scholarships and funding consultancy, career development, mentorship, and entrepreneurship support in Zimbabwe.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Study Abroad & Scholarship Consultancy"
        description="University admissions, scholarships and funding consultancy, career development, mentorship, and entrepreneurship support in Zimbabwe."
        path="/services"
        type="CollectionPage"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Info Hub Zimbabwe consultancy services",
          itemListElement: SERVICES.map((service, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Service",
              name: service.title,
              description: service.summary,
              serviceType: service.title,
              audience: {
                "@type": "Audience",
                audienceType: service.audience,
              },
              provider: {
                "@type": "Organization",
                name: SITE_NAME,
                url: SITE_URL,
              },
              areaServed: { "@type": "Country", name: "Zimbabwe" },
            },
          })),
        }}
      />

      <div className="max-w-3xl">
        <Badge variant="primary">Our Services</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Practical guidance from first shortlist to final offer.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Every Info Hub service is built around clear deliverables, transparent
          timelines, and real outcomes.
        </p>
      </div>

      <div className="mt-12 space-y-6">
        {SERVICES.map((service) => (
          <section
            key={service.id}
            id={service.id}
            className="grid gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold text-secondary-text">
                SERVICE {service.code} · {service.audience}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                {service.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {service.summary}
              </p>
              <div className="mt-5">
                <ButtonLink href="/contact" variant="primary">
                  Book a Consultation
                </ButtonLink>
              </div>
            </div>

            <div className="rounded-xl bg-canvas p-5 lg:col-span-7">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
                Key Deliverables
              </h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-text" />
                    <span className="text-ink">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
