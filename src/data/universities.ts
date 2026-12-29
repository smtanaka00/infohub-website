import universitiesData from "./universities.json";

export interface University {
  id: string;
  name: string;
  country: string;
  region: string;
  city: string;
  website: string;
  fields: string[];
  levels: string[];
}

/**
 * Merged directory: the original curated 1,610-institution dataset plus
 * Africa/Asia entries from the Hipolabs university-domains list. New entries
 * carry `fields: ["Various"]` / `levels: ["Varies"]` because programme data is
 * not available for every institution.
 */
export const UNIVERSITIES = universitiesData as University[];

const uniqueSorted = (values: string[]) =>
  Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));

export const UNIVERSITY_REGIONS = uniqueSorted(
  UNIVERSITIES.map((university) => university.region)
);
export const UNIVERSITY_COUNTRIES = uniqueSorted(
  UNIVERSITIES.map((university) => university.country)
);
export const UNIVERSITY_FIELDS = uniqueSorted(
  UNIVERSITIES.flatMap((university) => university.fields)
).filter((field) => field !== "Various");
export const UNIVERSITY_LEVELS = uniqueSorted(
  UNIVERSITIES.flatMap((university) => university.levels)
).filter((level) => level !== "Varies");

export const hasDetailedProgrammes = (university: University) =>
  !university.fields.includes("Various");
