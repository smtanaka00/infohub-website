"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ExternalLink,
  GraduationCap,
  Heart,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import {
  UNIVERSITIES,
  UNIVERSITY_COUNTRIES,
  UNIVERSITY_FIELDS,
  UNIVERSITY_LEVELS,
  UNIVERSITY_REGIONS,
  hasDetailedProgrammes,
  type University,
} from "@/data/universities";
import {
  UNIVERSITY_PAGE_SIZE,
  buildUniversitySearchIndex,
  searchUniversities,
  type UniversitySort,
} from "@/lib/university-search";
import { Badge } from "@/components/ui/Badge";
import { useStoredList } from "@/hooks/useStoredList";
import {
  EMPTY_FAVORITES,
  EMPTY_SAVED_SEARCHES,
  FAVORITES_STORAGE_KEY,
  MAX_COMPARE,
  MAX_SAVED_SEARCHES,
  SAVED_SEARCHES_STORAGE_KEY,
  createSavedSearch,
  isSameSearch,
  isSavedSearchArray,
  isStringArray,
  type SavedSearch,
} from "@/lib/university-library";

const SORTS: Array<{ value: UniversitySort; label: string }> = [
  { value: "relevance", label: "Best match" },
  { value: "name", label: "Name A–Z" },
  { value: "country", label: "Country A–Z" },
];

const QUICK_FILTERS = [
  { label: "Zimbabwe", country: "Zimbabwe" },
  { label: "South Africa", country: "South Africa" },
  { label: "Africa", region: "Africa" },
  { label: "UK", country: "United Kingdom" },
  { label: "USA", country: "United States" },
  { label: "Canada", country: "Canada" },
  { label: "Australia", country: "Australia" },
  { label: "Asia", region: "Asia" },
] as const;

const VALID_SORTS = new Set<string>(SORTS.map((sort) => sort.value));
const VALID_REGIONS = new Set(UNIVERSITY_REGIONS);
const VALID_COUNTRIES = new Set(UNIVERSITY_COUNTRIES);
const VALID_FIELDS = new Set(UNIVERSITY_FIELDS);
const VALID_LEVELS = new Set(UNIVERSITY_LEVELS);

function parseSort(value: string | null): UniversitySort {
  return value && VALID_SORTS.has(value) ? (value as UniversitySort) : "relevance";
}

/** Unknown/stale URL values fall back to "All" instead of silently zeroing results. */
function parseRegion(value: string | null): string {
  return value && VALID_REGIONS.has(value) ? value : "All";
}

function parseCountry(value: string | null, region: string): string {
  if (!value || !VALID_COUNTRIES.has(value)) return "All";
  if (
    region !== "All" &&
    !UNIVERSITIES.some(
      (university) =>
        university.region === region && university.country === value
    )
  ) {
    return "All";
  }
  return value;
}

function parseField(value: string | null): string {
  return value && VALID_FIELDS.has(value) ? value : "All";
}

function parseLevel(value: string | null): string {
  return value && VALID_LEVELS.has(value) ? value : "All";
}

function pageFromParam(value: string | null): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;
}

/**
 * Client-side university directory: relevance-ranked multi-token search,
 * typo tolerance, country/region/field/level filters, shareable URL state and
 * pagination. The dataset is loaded only on this route.
 */
export function UniversitySearch() {
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const initialRegion = parseRegion(searchParams.get("region"));
  const [region, setRegion] = useState(initialRegion);
  const [country, setCountry] = useState(() =>
    parseCountry(searchParams.get("country"), initialRegion)
  );
  const [field, setField] = useState(() =>
    parseField(searchParams.get("field"))
  );
  const [level, setLevel] = useState(() =>
    parseLevel(searchParams.get("level"))
  );
  const [sort, setSort] = useState<UniversitySort>(() =>
    parseSort(searchParams.get("sort"))
  );
  const [page, setPage] = useState(() =>
    pageFromParam(searchParams.get("page"))
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const [favoriteIds, setFavoriteIds] = useStoredList<string[]>(
    FAVORITES_STORAGE_KEY,
    EMPTY_FAVORITES,
    isStringArray
  );
  const [savedSearches, setSavedSearches] = useStoredList<SavedSearch[]>(
    SAVED_SEARCHES_STORAGE_KEY,
    EMPTY_SAVED_SEARCHES,
    isSavedSearchArray
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const deferredQuery = useDeferredValue(query);
  const sourceUniversities = useMemo(
    () =>
      savedOnly
        ? UNIVERSITIES.filter((university) => favoriteSet.has(university.id))
        : UNIVERSITIES,
    [savedOnly, favoriteSet]
  );
  const searchIndex = useMemo(
    () => buildUniversitySearchIndex(sourceUniversities),
    [sourceUniversities]
  );

  const result = useMemo(
    () =>
      searchUniversities(
        searchIndex,
        {
          query: deferredQuery,
          region,
          country,
          field,
          level,
          sort,
        },
        page
      ),
    [searchIndex, deferredQuery, region, country, field, level, sort, page]
  );

  const currentFilters = useMemo(
    () => ({ query, region, country, field, level, sort }),
    [query, region, country, field, level, sort]
  );

  const currentSaved = useMemo(
    () => savedSearches.find((saved) => isSameSearch(saved, currentFilters)),
    [savedSearches, currentFilters]
  );

  const compareUniversities = useMemo(
    () =>
      compareIds
        .map((id) => UNIVERSITIES.find((university) => university.id === id))
        .filter((university): university is University => Boolean(university)),
    [compareIds]
  );

  const countryOptions = useMemo(() => {
    if (region === "All") return UNIVERSITY_COUNTRIES;
    return Array.from(
      new Set(
        UNIVERSITIES.filter((university) => university.region === region).map(
          (university) => university.country
        )
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [region]);

  // Keep the URL shareable without triggering a Next.js navigation.
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (region !== "All") params.set("region", region);
    if (country !== "All") params.set("country", country);
    if (field !== "All") params.set("field", field);
    if (level !== "All") params.set("level", level);
    if (sort !== "relevance") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    const next = params.toString();
    window.history.replaceState(
      null,
      "",
      next ? `${window.location.pathname}?${next}` : window.location.pathname
    );
  }, [query, region, country, field, level, sort, page]);

  // Browser back/forward restores the URL state.
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const nextRegion = parseRegion(params.get("region"));
      setQuery(params.get("q") ?? "");
      setRegion(nextRegion);
      setCountry(parseCountry(params.get("country"), nextRegion));
      setField(parseField(params.get("field")));
      setLevel(parseLevel(params.get("level")));
      setSort(parseSort(params.get("sort")));
      setPage(pageFromParam(params.get("page")));
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const hasActiveFilters =
    query.trim().length > 0 ||
    region !== "All" ||
    country !== "All" ||
    field !== "All" ||
    level !== "All" ||
    savedOnly;

  const activeFilterCount =
    [region, country, field, level].filter((value) => value !== "All").length +
    (sort !== "relevance" ? 1 : 0);

  const clearFilters = () => {
    setQuery("");
    setRegion("All");
    setCountry("All");
    setField("All");
    setLevel("All");
    setSort("relevance");
    setSavedOnly(false);
    setPage(1);
    searchInputRef.current?.focus();
  };

  const applyQuickFilter = (filter: (typeof QUICK_FILTERS)[number]) => {
    setQuery("");
    setField("All");
    setLevel("All");
    setSavedOnly(false);
    setPage(1);

    if ("country" in filter) {
      setCountry(filter.country);
      setRegion("All");
    } else {
      setRegion(filter.region);
      setCountry("All");
    }
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((previous) =>
      previous.includes(id)
        ? previous.filter((favorite) => favorite !== id)
        : [...previous, id]
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((compare) => compare !== id);
      }
      if (previous.length >= MAX_COMPARE) return previous;
      return [...previous, id];
    });
  };

  const saveCurrentSearch = () => {
    if (currentSaved) return;
    const next = createSavedSearch(currentFilters);
    setSavedSearches((previous) =>
      [next, ...previous].slice(0, MAX_SAVED_SEARCHES)
    );
    setSavedOpen(true);
  };

  const applySavedSearch = (saved: SavedSearch) => {
    setQuery(saved.query);
    setRegion(saved.region);
    setCountry(saved.country);
    setField(saved.field);
    setLevel(saved.level);
    setSort(saved.sort);
    setSavedOnly(false);
    setPage(1);
    setSavedOpen(false);
  };

  const deleteSavedSearch = (id: string) => {
    setSavedSearches((previous) => previous.filter((saved) => saved.id !== id));
  };

  const startResult =
    result.total === 0 ? 0 : (result.page - 1) * UNIVERSITY_PAGE_SIZE + 1;
  const endResult =
    result.total === 0 ? 0 : startResult + result.items.length - 1;

  return (
    <div className="space-y-6">
      <div
        role="search"
        aria-label="University search"
        className="rounded-2xl border border-line bg-surface p-4 sm:p-5"
      >
        <div className="relative">
          <label htmlFor="university-query" className="sr-only">
            Search universities by name, country, city, field or level
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="university-query"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search university, country, city or field..."
            className="w-full rounded-xl border border-line bg-canvas py-2.5 pr-11 pl-10 text-base text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none lg:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setPage(1);
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_FILTERS.map((filter) => {
            const active =
              "country" in filter
                ? country === filter.country
                : region === filter.region;
            return (
              <button
                key={filter.label}
                type="button"
                onClick={() => applyQuickFilter(filter)}
                aria-pressed={active}
                className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-canvas text-ink-muted hover:bg-canvas-muted hover:text-ink"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setSavedOnly((previous) => !previous);
              setPage(1);
            }}
            aria-pressed={savedOnly}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
              savedOnly
                ? "border-primary bg-primary text-white"
                : "border-line bg-canvas text-ink-muted hover:bg-canvas-muted hover:text-ink"
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${savedOnly ? "fill-white" : ""}`}
              aria-hidden="true"
            />
            Saved ({favoriteIds.length})
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="university-filters"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-canvas px-4 text-sm font-semibold text-ink"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
          {(hasActiveFilters || sort !== "relevance") && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-11 rounded-xl px-3 text-sm font-semibold text-primary-text hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <div
          id="university-filters"
          className={`${filtersOpen ? "grid" : "hidden"} mt-3 gap-3 md:grid md:grid-cols-2 xl:grid-cols-5`}
        >
          <div>
            <label htmlFor="university-region" className="sr-only">
              Filter by region
            </label>
            <select
              id="university-region"
              value={region}
              onChange={(event) => {
                setRegion(event.target.value);
                setCountry("All");
                setPage(1);
              }}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              <option value="All">All regions</option>
              {UNIVERSITY_REGIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="university-country" className="sr-only">
              Filter by country
            </label>
            <select
              id="university-country"
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              <option value="All">All countries</option>
              {countryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="university-field" className="sr-only">
              Filter by field of study
            </label>
            <select
              id="university-field"
              value={field}
              onChange={(event) => {
                setField(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              <option value="All">All fields</option>
              {UNIVERSITY_FIELDS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="university-level" className="sr-only">
              Filter by study level
            </label>
            <select
              id="university-level"
              value={level}
              onChange={(event) => {
                setLevel(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              <option value="All">All levels</option>
              {UNIVERSITY_LEVELS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="university-sort" className="sr-only">
              Sort results
            </label>
            <select
              id="university-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as UniversitySort);
                setPage(1);
              }}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-base text-ink focus:border-primary focus:outline-none lg:text-sm"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
          Programme filters apply to institutions with detailed programme data.
          Other institutions are still searchable by name, country and city.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          className="font-mono text-xs text-ink-muted"
          role="status"
          aria-live="polite"
        >
          {result.total === 0
            ? "No universities found"
            : `Showing ${startResult}–${endResult} of ${result.total.toLocaleString()} universities`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={saveCurrentSearch}
            disabled={Boolean(currentSaved)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-canvas-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            {currentSaved ? "Search saved" : "Save search"}
          </button>
          {savedSearches.length > 0 && (
            <button
              type="button"
              onClick={() => setSavedOpen((open) => !open)}
              aria-expanded={savedOpen}
              aria-controls="saved-searches"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-canvas-muted"
            >
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Saved searches ({savedSearches.length})
            </button>
          )}
          {(hasActiveFilters || sort !== "relevance") && (
            <button
              type="button"
              onClick={clearFilters}
              className="hidden min-h-9 rounded-lg px-2 text-xs font-semibold text-primary-text hover:underline md:inline-flex md:items-center"
            >
              Clear filters
            </button>
          )}
          <p className="font-mono text-xs text-ink-muted">
            Page {result.page} of {result.pageCount}
          </p>
        </div>
      </div>

      {savedOpen && savedSearches.length > 0 && (
        <div
          id="saved-searches"
          className="rounded-2xl border border-line bg-surface p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-ink">
              Saved searches
            </h2>
            <button
              type="button"
              onClick={() => setSavedOpen(false)}
              aria-label="Close saved searches"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {savedSearches.map((saved) => (
              <li
                key={saved.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => applySavedSearch(saved)}
                  className="min-w-0 truncate text-left text-sm font-medium text-ink hover:underline"
                >
                  {saved.name}
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedSearch(saved.id)}
                  aria-label={`Delete saved search ${saved.name}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas-muted hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {savedOnly && favoriteIds.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <Heart className="mx-auto h-8 w-8 text-danger" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-ink">
            No saved universities yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Tap the heart on any university card to save it here. Saved
            universities stay in this browser.
          </p>
          <button
            type="button"
            onClick={() => setSavedOnly(false)}
            className="mt-4 min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Browse all universities
          </button>
        </div>
      ) : result.items.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <GraduationCap
            className="mx-auto h-8 w-8 text-primary-text"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-display text-xl font-bold text-ink">
            {savedOnly
              ? "No saved universities match these filters."
              : "No universities match that search."}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            {savedOnly
              ? "Clear a filter or switch back to all universities."
              : "Try a country like Zimbabwe, a field like Medicine, or a shorter university name. Clearing a filter often helps."}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((university) => (
            <UniversityCard
              key={university.id}
              university={university}
              isFavorite={favoriteSet.has(university.id)}
              onToggleFavorite={() => toggleFavorite(university.id)}
              isComparing={compareIds.includes(university.id)}
              onToggleCompare={() => toggleCompare(university.id)}
              compareDisabled={
                !compareIds.includes(university.id) &&
                compareIds.length >= MAX_COMPARE
              }
            />
          ))}
        </div>
      )}

      {result.pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={result.page <= 1}
            onClick={() => setPage(result.page - 1)}
            className="min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-ink-muted">
            {result.page} / {result.pageCount}
          </span>
          <button
            type="button"
            disabled={result.page >= result.pageCount}
            onClick={() => setPage(result.page + 1)}
            className="min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {compareIds.length > 0 && (
        <>
          <div className="h-24" aria-hidden="true" />
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-ink-muted">
                  Compare ({compareIds.length}/{MAX_COMPARE})
                </span>
                {compareUniversities.map((university) => (
                  <span
                    key={university.id}
                    className="inline-flex max-w-full items-center gap-1 rounded-full border border-line bg-canvas px-2 py-1 text-xs text-ink"
                  >
                    <span className="max-w-[12rem] truncate">
                      {university.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleCompare(university.id)}
                      aria-label={`Remove ${university.name} from comparison`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full text-ink-muted hover:bg-canvas-muted hover:text-danger"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="min-h-9 rounded-lg px-2 text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  disabled={compareIds.length < 2}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Compare
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {compareOpen && (
        <CompareDialog
          universities={compareUniversities}
          onClose={() => setCompareOpen(false)}
        />
      )}
    </div>
  );
}

interface UniversityCardProps {
  university: University;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isComparing: boolean;
  onToggleCompare: () => void;
  compareDisabled: boolean;
}

function UniversityCard({
  university,
  isFavorite,
  onToggleFavorite,
  isComparing,
  onToggleCompare,
  compareDisabled,
}: UniversityCardProps) {
  const detailed = hasDetailedProgrammes(university);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <Badge variant="neutral">{university.region}</Badge>
          <div className="flex min-w-0 items-center gap-1">
            <span className="truncate font-mono text-xs text-ink-muted">
              {university.country}
            </span>
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${university.name} from saved`
                  : `Save ${university.name}`
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas-muted hover:text-ink"
            >
              <Heart
                className={`h-4 w-4 ${
                  isFavorite ? "fill-danger text-danger" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
        <h2 className="mt-3 font-display text-lg font-bold text-ink">
          {university.name}
        </h2>
        {university.city !== "N/A" && (
          <p className="mt-1 font-mono text-xs text-ink-muted">
            {university.city}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          {detailed
            ? university.fields.slice(0, 3).join(" · ")
            : "Programme details vary — visit the university website."}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <span className="font-mono text-xs text-primary-text">
          {detailed ? university.levels.join(", ") : "Levels vary"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleCompare}
            disabled={compareDisabled}
            aria-pressed={isComparing}
            aria-label={
              isComparing
                ? `Added ${university.name}. Remove from comparison.`
                : `Compare ${university.name}`
            }
            className={`inline-flex min-h-9 items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors ${
              isComparing
                ? "border-primary bg-primary-soft text-primary-on-soft"
                : "border-line bg-canvas text-ink-muted hover:bg-canvas-muted hover:text-ink"
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {isComparing ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isComparing ? "Added" : "Compare"}
          </button>
          {university.website && (
            <a
              href={university.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-primary-text hover:underline"
            >
              Visit
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function CompareDialog({
  universities,
  onClose,
}: {
  universities: University[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Intentionally no `dialog.close()` cleanup. React removes the node on
    // unmount, and calling close() would emit a `close` event that fires
    // onClose during React Strict Mode's mount/unmount probe — immediately
    // re-closing the dialog and making Compare appear broken in development.
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      aria-labelledby="compare-title"
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-5xl rounded-2xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-brand-deep/60"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2
          id="compare-title"
          className="font-display text-xl font-bold text-ink"
        >
          Compare universities
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close comparison"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas-muted hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="overflow-x-auto p-5">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr>
              <th scope="col" className="border-b border-line pb-2 pr-4 font-mono text-xs uppercase tracking-wider text-ink-muted">
                Attribute
              </th>
              {universities.map((university) => (
                <th
                  key={university.id}
                  scope="col"
                  className="border-b border-line pb-2 pr-4 font-display text-sm font-bold text-ink"
                >
                  {university.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="border-b border-line py-2 pr-4 font-mono text-xs font-semibold text-ink-muted">
                Country
              </th>
              {universities.map((university) => (
                <td key={university.id} className="border-b border-line py-2 pr-4 text-ink">
                  {university.country}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="border-b border-line py-2 pr-4 font-mono text-xs font-semibold text-ink-muted">
                Region
              </th>
              {universities.map((university) => (
                <td key={university.id} className="border-b border-line py-2 pr-4 text-ink">
                  {university.region}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="border-b border-line py-2 pr-4 font-mono text-xs font-semibold text-ink-muted">
                City
              </th>
              {universities.map((university) => (
                <td key={university.id} className="border-b border-line py-2 pr-4 text-ink">
                  {university.city}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="border-b border-line py-2 pr-4 font-mono text-xs font-semibold text-ink-muted">
                Fields
              </th>
              {universities.map((university) => (
                <td key={university.id} className="border-b border-line py-2 pr-4 text-ink">
                  {hasDetailedProgrammes(university)
                    ? university.fields.join(", ")
                    : "Programme details vary"}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="border-b border-line py-2 pr-4 font-mono text-xs font-semibold text-ink-muted">
                Levels
              </th>
              {universities.map((university) => (
                <td key={university.id} className="border-b border-line py-2 pr-4 text-ink">
                  {hasDetailedProgrammes(university)
                    ? university.levels.join(", ")
                    : "Levels vary"}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="py-2 pr-4 font-mono text-xs font-semibold text-ink-muted">
                Website
              </th>
              {universities.map((university) => (
                <td key={university.id} className="py-2 pr-4">
                  {university.website ? (
                    <a
                      href={university.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-primary-text hover:underline"
                    >
                      Visit website
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </dialog>
  );
}
