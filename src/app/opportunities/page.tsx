import { Badge } from "@/components/ui/Badge";
import { OpportunitiesExplorer } from "@/components/opportunities/OpportunitiesExplorer";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { JsonLd } from "@/components/seo/JsonLd";
import { OPPORTUNITIES } from "@/data/opportunities";

export const metadata = buildMetadata({
  title: "Scholarships & Opportunities Hub",
  description:
    "Search verified scholarships, university admissions, fellowships, internships, graduate trainee programmes, and entrepreneurship opportunities for Zimbabweans.",
  path: "/opportunities",
});

export default function OpportunitiesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Scholarships & Opportunities Hub"
        description="Search verified scholarships, university admissions, fellowships, internships, graduate trainee programmes, and entrepreneurship opportunities for Zimbabweans."
        path="/opportunities"
        type="CollectionPage"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Verified opportunities for Zimbabwean students",
          itemListElement: OPPORTUNITIES.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "EducationalOccupationalProgram",
              name: item.title,
              description: item.summary,
              url: item.officialUrl,
              occupationalCategory: item.category,
              provider: { "@type": "Organization", name: item.provider },
            },
          })),
        }}
      />

      <div className="max-w-3xl">
        <Badge variant="primary">Opportunities Hub</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Verified pathways, updated and clearly labelled.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Filter by category, country, academic level, or opportunities where
          Info Hub provides direct application assistance. Every listing shows
          its verification date and official source link.
        </p>
      </div>

      <div className="mt-10">
        <OpportunitiesExplorer />
      </div>
    </div>
  );
}
