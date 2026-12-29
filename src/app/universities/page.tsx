import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Globe2, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { UniversitySearch } from "@/components/universities/UniversitySearch";
import {
  FEATURED_UNIVERSITIES,
  UNIVERSITY_COUNT,
  UNIVERSITY_REGION_COUNTS,
} from "@/data/universities-summary";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "University Search & Study Destinations",
  description: `Search ${UNIVERSITY_COUNT.toLocaleString()} universities across Zimbabwe, Africa, Asia, Europe, the UK, USA, Canada and Australia. Filter by country, field of study and level.`,
  path: "/universities",
  keywords: [
    "Zimbabwe universities",
    "African universities",
    "university search",
    "study abroad Zimbabwe",
    "international university directory",
  ],
});

function SearchSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="h-40 animate-pulse rounded-2xl border border-line bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-44 animate-pulse rounded-2xl border border-line bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

export default function UniversitiesPage() {
  const africaCount = UNIVERSITY_REGION_COUNTS.Africa ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="University Search & Study Destinations"
        description={`Search ${UNIVERSITY_COUNT.toLocaleString()} universities across Zimbabwe, Africa, Asia, Europe, the UK, USA, Canada and Australia.`}
        path="/universities"
        type="CollectionPage"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Featured Zimbabwe universities",
          itemListElement: FEATURED_UNIVERSITIES.map((university, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "CollegeOrUniversity",
              name: university.name,
              url: university.website || undefined,
              address: {
                "@type": "PostalAddress",
                addressLocality: university.city,
                addressCountry: "ZW",
              },
            },
          })),
        }}
      />

      <div className="max-w-3xl">
        <Badge variant="primary">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          University Directory
        </Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Find your university.
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Search {UNIVERSITY_COUNT.toLocaleString()} institutions across{" "}
          {africaCount.toLocaleString()} African universities,{" "}
          {FEATURED_UNIVERSITIES.length} in Zimbabwe, and thousands more across
          Asia, Europe, the UK, USA, Canada and Australia. Results are ranked by
          relevance, with typo-tolerant matching.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge variant="neutral">
          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
          {UNIVERSITY_COUNT.toLocaleString()} institutions
        </Badge>
        <Badge variant="secondary">{africaCount.toLocaleString()} in Africa</Badge>
        <Badge variant="accent">
          {FEATURED_UNIVERSITIES.length} in Zimbabwe
        </Badge>
      </div>

      <div className="mt-5 flex items-center gap-3 overflow-x-auto pb-1 text-sm">
        <span className="shrink-0 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Popular in Zimbabwe
        </span>
        {FEATURED_UNIVERSITIES.slice(0, 4).map((university) => (
          <a
            key={university.name}
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-primary-text hover:underline"
          >
            {university.name}
          </a>
        ))}
        <Link
          href="/universities?country=Zimbabwe"
          className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-primary-text hover:underline"
        >
          All Zimbabwe universities
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8">
        <Suspense fallback={<SearchSkeleton />}>
          <UniversitySearch />
        </Suspense>
      </div>

      <p className="mt-8 text-xs leading-relaxed text-ink-muted">
        Directory data is provided for discovery only. Always confirm
        programmes, fees, accreditation and deadlines on the official
        university website. Last reviewed: 2026-12-29.
      </p>
    </div>
  );
}
