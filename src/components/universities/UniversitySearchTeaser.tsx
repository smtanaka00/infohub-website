import Link from "next/link";
import { ArrowRight, GraduationCap, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  FEATURED_UNIVERSITIES,
  UNIVERSITY_COUNT,
} from "@/data/universities-summary";

const QUICK_LINKS = [
  { label: "Zimbabwe", href: "/universities?country=Zimbabwe" },
  { label: "South Africa", href: "/universities?country=South%20Africa" },
  { label: "Africa", href: "/universities?region=Africa" },
  { label: "UK", href: "/universities?country=United%20Kingdom" },
  { label: "USA", href: "/universities?country=United%20States" },
  { label: "Asia", href: "/universities?region=Asia" },
];

/**
 * Lightweight gateway on /resources. The full 5,000+ institution directory
 * lives on /universities so the resources bundle stays small.
 */
export function UniversitySearchTeaser() {
  return (
    <section
      id="college-search"
      className="scroll-mt-24 rounded-2xl border border-line bg-surface p-6 sm:p-8"
    >
      <div className="max-w-3xl">
        <Badge variant="primary">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          University Directory
        </Badge>
        <h2 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">
          Search {UNIVERSITY_COUNT.toLocaleString()} universities worldwide.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {UNIVERSITY_COUNT.toLocaleString()} institutions, including all{" "}
          {FEATURED_UNIVERSITIES.length} Zimbabwean universities and
          institutions across Africa, Asia, Europe, the UK, USA, Canada and
          Australia.
        </p>
      </div>

      <form
        action="/universities"
        method="get"
        className="mt-5 flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="university-teaser-query" className="sr-only">
          Search universities
        </label>
        <input
          id="university-teaser-query"
          name="q"
          type="search"
          placeholder="University, country, city or field..."
          className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none lg:text-sm"
        />
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Search
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="inline-flex min-h-9 items-center rounded-full border border-line bg-canvas px-3 text-xs font-semibold text-ink-muted hover:bg-canvas-muted hover:text-ink"
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-xs text-ink-muted">
          Popular: {FEATURED_UNIVERSITIES.slice(0, 3).map((u) => u.name).join(" · ")}
        </p>
        <Link
          href="/universities"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary-text hover:underline"
        >
          Open the full university search
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
