import { Badge } from "@/components/ui/Badge";
import { ResourcesTabs } from "@/components/resources/ResourcesTabs";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";

export const metadata = buildMetadata({
  title: "University Search & Study Resources",
  description:
    "Search 5,300+ global universities, download official Info Hub brochures (with file sizes shown for low-bandwidth users), and explore ZIMSEC & Cambridge study guides.",
  path: "/resources",
});

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="University Search & Study Resources"
        description="Search 5,300+ global universities, download official Info Hub brochures (with file sizes shown for low-bandwidth users), and explore ZIMSEC & Cambridge study guides."
        path="/resources"
        type="CollectionPage"
      />

      <div className="max-w-3xl">
        <Badge variant="primary">Learning Resources</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          University directory, study guides & official booklets.
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Built to work cleanly on low-bandwidth mobile connections—PDF file
          sizes are labelled upfront and our 5,300+ university search runs
          instantly in your browser.
        </p>
      </div>

      <div className="mt-10">
        <ResourcesTabs />
      </div>
    </div>
  );
}
