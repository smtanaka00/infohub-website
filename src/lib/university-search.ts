import type { University } from "@/data/universities";

export const UNIVERSITY_PAGE_SIZE = 24;

export type UniversitySort = "relevance" | "name" | "country";

export interface UniversityFilters {
  query: string;
  region: string;
  country: string;
  field: string;
  level: string;
  sort: UniversitySort;
}

export interface UniversitySearchResult {
  items: University[];
  total: number;
  page: number;
  pageCount: number;
}

export interface SearchIndexEntry {
  university: University;
  name: string;
  aliases: string;
  country: string;
  region: string;
  city: string;
  fields: string;
  levels: string;
}

const NAME_ALIASES: Record<string, string> = {
  "university of zimbabwe": "uz",
  "national university of science and technology bulawayo": "nust",
  "midlands state university": "msu",
  "harare institute of technology": "hit",
  "chinhoyi university of technology": "cut",
  "bindura university of science education": "buse",
  "great zimbabwe university": "gzu",
  "lupane state university": "lsu",
  "zimbabwe open university": "zou",
  "women s university in africa": "wua",
  "zimbabwe ezekiel guti university": "zegu",
  "africa university": "au",
};

const COUNTRY_ALIASES: Record<string, string> = {
  "united states": "usa us america",
  "united kingdom": "uk britain england scotland wales",
  "united arab emirates": "uae emirates",
  zimbabwe: "zim",
  "south africa": "rsa",
  china: "prc",
  "south korea": "korea",
  "north korea": "korea dprk",
  "czech republic": "czechia",
  "ivory coast": "cote d ivoire",
  "democratic republic of the congo": "drc congo",
  "russian federation": "russia",
  "viet nam": "vietnam",
  "syrian arab republic": "syria",
  "iran islamic republic of": "iran",
  "tanzania united republic of": "tanzania",
};

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function withCountryAliases(country: string): string {
  const normalized = normalizeSearchText(country);
  return `${normalized} ${COUNTRY_ALIASES[normalized] ?? ""}`.trim();
}

export function buildUniversitySearchIndex(
  universities: University[]
): SearchIndexEntry[] {
  return universities.map((university) => {
    const name = normalizeSearchText(university.name);
    return {
      university,
      name,
      aliases: NAME_ALIASES[name] ?? "",
      country: withCountryAliases(university.country),
    region: normalizeSearchText(university.region),
    city: normalizeSearchText(university.city),
      fields: normalizeSearchText(university.fields.join(" ")),
      levels: normalizeSearchText(university.levels.join(" ")),
    };
  });
}

export function tokenizeUniversityQuery(query: string): string[] {
  return normalizeSearchText(query)
    .split(" ")
    .filter((token) => token.length >= 2);
}

/**
 * Bounded Levenshtein distance. Returns `max + 1` when the distance exceeds
 * `max`, which keeps typo matching cheap across thousands of institutions.
 */
function boundedLevenshtein(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;

  const previous = new Array<number>(b.length + 1);
  const current = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) previous[j] = j;

  for (let i = 1; i <= a.length; i++) {
    current[0] = i;
    let rowMin = current[0];

    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + cost
      );
      if (current[j] < rowMin) rowMin = current[j];
    }

    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) previous[j] = current[j];
  }

  return previous[b.length];
}

function textMatches(text: string, token: string): boolean {
  if (!text) return false;
  const words = text.split(" ");

  // Very short tokens (uk, us, eu) must match a whole word; otherwise
  // "uk" would match "Shukutoku" or "Ukraine".
  if (token.length <= 2) return words.includes(token);

  return text.includes(token) || words.some((word) => word.startsWith(token));
}

function fuzzyNameMatch(name: string, token: string): boolean {
  if (token.length < 4) return false;
  const maxDistance = token.length <= 6 ? 1 : 2;

  return name.split(" ").some((word) => {
    if (Math.abs(word.length - token.length) > maxDistance) return false;
    return boundedLevenshtein(word, token, maxDistance) <= maxDistance;
  });
}

function scoreEntry(entry: SearchIndexEntry, tokens: string[]): number {
  let score = 0;

  for (const token of tokens) {
    let best = 0;

    if (entry.name === token) best = 120;
    else if (token.length > 2 && entry.name.startsWith(token)) best = 100;
    else if (textMatches(entry.name, token)) best = 80;
    else if (textMatches(entry.aliases, token)) best = 90;
    else if (textMatches(entry.country, token)) best = 60;
    else if (textMatches(entry.region, token)) best = 50;
    else if (textMatches(entry.city, token)) best = 40;
    else if (textMatches(entry.fields, token)) best = 30;
    else if (textMatches(entry.levels, token)) best = 20;
    else if (fuzzyNameMatch(entry.name, token)) best = 10;

    // Every query token must match somewhere (AND semantics).
    if (best === 0) return 0;
    score += best;
  }

  return score;
}

export function searchUniversities(
  index: SearchIndexEntry[],
  filters: UniversityFilters,
  page = 1,
  pageSize = UNIVERSITY_PAGE_SIZE
): UniversitySearchResult {
  const tokens = tokenizeUniversityQuery(filters.query);
  const matches: Array<{ university: University; score: number }> = [];

  for (const entry of index) {
    const { university } = entry;

    if (filters.region !== "All" && university.region !== filters.region) {
      continue;
    }
    if (filters.country !== "All" && university.country !== filters.country) {
      continue;
    }
    if (filters.field !== "All" && !university.fields.includes(filters.field)) {
      continue;
    }
    if (filters.level !== "All" && !university.levels.includes(filters.level)) {
      continue;
    }

    const matchScore = tokens.length === 0 ? 0 : scoreEntry(entry, tokens);
    if (tokens.length > 0 && matchScore === 0) continue;

    // Zimbabwe-first, then the rest of Africa, then global results. This also
    // makes the default (empty query) view useful instead of alphabetical.
    const localBoost =
      university.country === "Zimbabwe"
        ? 15
        : university.region === "Africa"
          ? 5
          : 0;

    matches.push({ university, score: matchScore + localBoost });
  }

  matches.sort((a, b) => {
    if (filters.sort === "name") {
      return a.university.name.localeCompare(b.university.name);
    }
    if (filters.sort === "country") {
      return (
        a.university.country.localeCompare(b.university.country) ||
        a.university.name.localeCompare(b.university.name)
      );
    }

    return (
      b.score - a.score ||
      a.university.name.localeCompare(b.university.name)
    );
  });

  const total = matches.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;

  return {
    items: matches
      .slice(start, start + pageSize)
      .map((match) => match.university),
    total,
    page: safePage,
    pageCount,
  };
}
