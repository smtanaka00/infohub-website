import type { UniversitySort } from "@/lib/university-search";

export const FAVORITES_STORAGE_KEY = "infohub-university-favorites-v1";
export const SAVED_SEARCHES_STORAGE_KEY = "infohub-university-saved-searches-v1";

export const EMPTY_FAVORITES: string[] = [];
export const EMPTY_SAVED_SEARCHES: SavedSearch[] = [];

export const MAX_SAVED_SEARCHES = 12;
export const MAX_COMPARE = 3;

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  region: string;
  country: string;
  field: string;
  level: string;
  sort: UniversitySort;
  createdAt: number;
}

export interface SavedSearchFilters {
  query: string;
  region: string;
  country: string;
  field: string;
  level: string;
  sort: UniversitySort;
}

export function buildSavedSearchName(filters: SavedSearchFilters): string {
  const parts = [
    filters.query.trim(),
    filters.country !== "All" ? filters.country : "",
    filters.region !== "All" ? filters.region : "",
    filters.field !== "All" ? filters.field : "",
    filters.level !== "All" ? filters.level : "",
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(" · ") : "All universities";
}

export function isSameSearch(
  saved: SavedSearch,
  filters: SavedSearchFilters
): boolean {
  return (
    saved.query === filters.query &&
    saved.region === filters.region &&
    saved.country === filters.country &&
    saved.field === filters.field &&
    saved.level === filters.level &&
    saved.sort === filters.sort
  );
}

const VALID_SORTS = new Set<UniversitySort>(["relevance", "name", "country"]);

/** Guards stored favourite IDs against stale or tampered shapes. */
export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/** Guards stored saved searches against stale or tampered shapes. */
export function isSavedSearchArray(value: unknown): value is SavedSearch[] {
  return (
    Array.isArray(value) &&
    value.every((item) => {
      if (!item || typeof item !== "object") return false;
      const saved = item as Record<string, unknown>;
      return (
        typeof saved.id === "string" &&
        typeof saved.name === "string" &&
        typeof saved.query === "string" &&
        typeof saved.region === "string" &&
        typeof saved.country === "string" &&
        typeof saved.field === "string" &&
        typeof saved.level === "string" &&
        typeof saved.sort === "string" &&
        VALID_SORTS.has(saved.sort as UniversitySort) &&
        typeof saved.createdAt === "number"
      );
    })
  );
}

export function createSavedSearch(filters: SavedSearchFilters): SavedSearch {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: buildSavedSearchName(filters),
    ...filters,
    createdAt: Date.now(),
  };
}
