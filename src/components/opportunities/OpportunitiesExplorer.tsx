"use client";

import { useMemo, useState } from "react";
import { Search, ExternalLink, Calendar, ShieldCheck, X } from "lucide-react";
import { OPPORTUNITIES, type Opportunity } from "@/data/opportunities";
import { Badge } from "@/components/ui/Badge";

const CATEGORIES = Array.from(new Set(OPPORTUNITIES.map((o) => o.category)));
const COUNTRIES = Array.from(new Set(OPPORTUNITIES.map((o) => o.country)));
const LEVELS = Array.from(new Set(OPPORTUNITIES.map((o) => o.academicLevel)));

function statusBadgeVariant(status: Opportunity["status"]) {
  if (status === "Closing Soon") return "warning";
  if (status === "Rolling") return "accent";
  return "primary";
}

/**
 * Interactive filterable Opportunities Hub directory.
 */
export function OpportunitiesExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [country, setCountry] = useState("All");
  const [level, setLevel] = useState("All");
  const [directOnly, setDirectOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPPORTUNITIES.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (country !== "All" && item.country !== country) return false;
      if (level !== "All" && item.academicLevel !== level) return false;
      if (
        directOnly &&
        item.assistanceType !== "Info Hub Direct Assistance"
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q)
      );
    });
  }, [query, category, country, level, directOnly]);

  const hasFilters =
    query !== "" ||
    category !== "All" ||
    country !== "All" ||
    level !== "All" ||
    directOnly;

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setCountry("All");
    setLevel("All");
    setDirectOnly(false);
  };

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scholarships, fellowships, countries..."
              aria-label="Search opportunities"
              className="w-full rounded-xl border border-line bg-canvas py-2.5 pr-4 pl-10 text-base text-ink lg:text-sm placeholder:text-ink-muted focus:border-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter by country"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            >
              <option value="All">All Countries</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter by academic level"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={directOnly}
              onChange={(e) => setDirectOnly(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-primary"
            />
            <span>Show only opportunities with Info Hub Direct Assistance</span>
          </label>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-ink-muted">
              {filtered.length} {filtered.length === 1 ? "result" : "results"}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-secondary-text hover:bg-canvas-muted"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <p className="font-display text-lg font-bold text-ink">
            No matching opportunities found
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Try clearing a filter or searching with broader keywords.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={statusBadgeVariant(item.status)}>
                    {item.status}
                  </Badge>
                  <Badge
                    variant={
                      item.assistanceType === "Info Hub Direct Assistance"
                        ? "primary"
                        : "neutral"
                    }
                  >
                    {item.assistanceType === "Info Hub Direct Assistance" && (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}
                    {item.assistanceType}
                  </Badge>
                </div>

                <h2 className="mt-4 font-display text-xl font-bold text-ink">
                  {item.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-ink-muted">
                  {item.provider} · {item.country} · {item.fundingType}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {item.summary}
                </p>

                <div className="mt-4 rounded-xl bg-canvas p-3 text-xs text-ink-muted">
                  <span className="font-semibold text-ink">Eligibility: </span>
                  {item.eligibility}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex items-center gap-3 font-mono text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-secondary-text" />
                    Due {item.deadline}
                  </span>
                  <span>· Verified {item.lastVerified}</span>
                </div>

                <a
                  href={item.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Official Link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
