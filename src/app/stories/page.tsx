import { ShieldCheck } from "lucide-react";
import { STORIES } from "@/data/site-content";
import { Badge } from "@/components/ui/Badge";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";

export const metadata = buildMetadata({
  title: "Success Stories & Testimonials",
  description:
    "Verified student outcomes, scholarship journeys, and parent testimonials from Info Hub Zimbabwe.",
  path: "/stories",
});

export default function StoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Success Stories & Testimonials"
        description="Verified student outcomes, scholarship journeys, and parent testimonials from Info Hub Zimbabwe."
        path="/stories"
        type="CollectionPage"
      />

      <div className="max-w-3xl">
        <Badge variant="accent">Verified Outcomes</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Success Stories & Testimonials
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          We clearly separate documented Success Stories (verifiable academic or
          scholarship outcomes) from general Testimonials. Every entry is
          consented and administrator-approved.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {STORIES.map((story) => (
          <article
            key={story.id}
            className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge
                  variant={
                    story.type === "Success Story" ? "primary" : "secondary"
                  }
                >
                  {story.type}
                </Badge>
                {story.verified && (
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-primary-text">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink">
                “{story.quote}”
              </p>
            </div>

            <div className="mt-6 border-t border-line pt-4">
              <p className="font-display text-base font-bold text-ink">
                {story.name}
              </p>
              <p className="font-mono text-xs text-ink-muted">
                {story.programme}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-primary-text">
                {story.outcome}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
