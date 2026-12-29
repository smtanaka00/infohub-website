/**
 * build-universities.mjs
 *
 * Regenerates src/data/universities.json and universities-summary.ts from:
 *   1. src/data/colleges.json (curated seed with fields/levels)
 *   2. a Hipolabs university-domains-list JSON file
 *
 * Download the source once:
 *   curl -L -o /tmp/world-universities.json \
 *     https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json
 *
 * Run:
 *   UNIVERSITY_SOURCE=/tmp/world-universities.json node scripts/build-universities.mjs
 */
import { readFileSync, writeFileSync, statSync } from "node:fs";

const sourcePath = process.env.UNIVERSITY_SOURCE ?? "/tmp/world-universities.json";

const AFRICA = new Set([
  "Zimbabwe","South Africa","Botswana","Namibia","Zambia","Malawi","Mozambique",
  "Kenya","Tanzania","Uganda","Rwanda","Ghana","Nigeria","Egypt","Morocco",
  "Tunisia","Algeria","Ethiopia","Senegal","Cameroon","Ivory Coast","Côte d'Ivoire",
  "Mauritius","Madagascar","Lesotho","Eswatini","Angola","Sudan","South Sudan",
  "Somalia","Libya","Burkina Faso","Mali","Niger","Chad","Benin","Togo","Guinea",
  "Sierra Leone","Liberia","Gambia","Guinea-Bissau","Mauritania","Cape Verde",
  "Seychelles","Comoros","Djibouti","Eritrea","Gabon","Congo",
  "Democratic Republic of the Congo","Central African Republic","Burundi",
]);

const ASIA = new Set([
  "China","India","United Arab Emirates","Turkey","Türkiye","Malaysia","Singapore",
  "Japan","South Korea","Korea, Republic of","Hong Kong","Pakistan","Bangladesh",
  "Sri Lanka","Indonesia","Thailand","Vietnam","Philippines","Saudi Arabia","Qatar",
  "Jordan","Lebanon","Kuwait","Oman","Bahrain","Iraq","Iran","Israel","Palestine",
  "Nepal","Bhutan","Maldives","Mongolia","Myanmar","Cambodia","Laos","Brunei",
  "Taiwan","Kazakhstan","Uzbekistan","Kyrgyzstan","Tajikistan","Turkmenistan",
  "Azerbaijan","Armenia","Georgia",
]);

const ZIMBABWE_META = {
  "University of Zimbabwe": { city: "Harare", fields: ["Medicine","Law","Engineering","Business","Agriculture","Humanities"], levels: ["Bachelor","Master","PhD"] },
  "National University of Science and Technology Bulawayo": { city: "Bulawayo", fields: ["Engineering","Applied Science","Business","Architecture","Computer Science"], levels: ["Bachelor","Master","PhD"] },
  "Midlands State University": { city: "Gweru", fields: ["Business","Law","Education","Engineering","Agriculture","Social Science"], levels: ["Bachelor","Master","PhD"] },
  "Harare Institute of Technology": { city: "Harare", fields: ["Engineering","Information Technology","Biotechnology","Business"], levels: ["Bachelor","Master"] },
  "Chinhoyi University of Technology": { city: "Chinhoyi", fields: ["Engineering","Agriculture","Business","Art & Design","Information Technology"], levels: ["Bachelor","Master","PhD"] },
  "Bindura University of Science Education": { city: "Bindura", fields: ["Science","Education","Agriculture","Computer Science"], levels: ["Bachelor","Master","PhD"] },
  "Great Zimbabwe University": { city: "Masvingo", fields: ["Education","Arts","Law","Business","Social Science"], levels: ["Bachelor","Master","PhD"] },
  "Lupane State University": { city: "Lupane", fields: ["Agriculture","Humanities","Business","Science"], levels: ["Bachelor","Master"] },
  "Zimbabwe Open University": { city: "Harare (distance learning)", fields: ["Distance Education","Business","Agriculture","Education","Social Science"], levels: ["Bachelor","Master"] },
  "Solusi University": { city: "Bulawayo", fields: ["Business","Theology","Education","Science","Humanities"], levels: ["Bachelor","Master"] },
  "Africa University": { city: "Mutare", fields: ["Business","Health","Education","Agriculture","Theology","Social Science"], levels: ["Bachelor","Master","PhD"] },
  "Catholic University in Zimbabwe": { city: "Harare", fields: ["Business","Education","Humanities","Social Science"], levels: ["Bachelor","Master"] },
  "Women's University in Africa": { city: "Harare", fields: ["Business","Social Science","Agriculture","Education"], levels: ["Bachelor","Master"] },
  "Zimbabwe Ezekiel Guti University": { city: "Bindura", fields: ["Business","Education","Theology","Social Science"], levels: ["Bachelor","Master"] },
  "Reformed Church University": { city: "Masvingo", fields: ["Education","Business","Theology","Social Science"], levels: ["Bachelor","Master"] },
};

const slug = (value) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const key = (university) =>
  `${university.name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")}|${university.country.toLowerCase()}`;

const regionFor = (country) =>
  AFRICA.has(country) ? "Africa" : ASIA.has(country) ? "Asia" : null;

const curated = JSON.parse(readFileSync("src/data/colleges.json", "utf8"));
const source = JSON.parse(readFileSync(sourcePath, "utf8"));

const merged = [];
const seen = new Set();

for (const university of curated) {
  const id = key(university);
  if (seen.has(id)) continue;
  seen.add(id);
  merged.push(university);
}

let added = 0;
for (const university of source) {
  const region = regionFor(university.country);
  if (!region) continue;

  const id = key({ name: university.name, country: university.country });
  if (seen.has(id)) continue;
  seen.add(id);

  const website =
    university.web_pages?.[0] ??
    (university.domains?.[0] ? `https://${university.domains[0]}` : "");
  const zim = university.country === "Zimbabwe" ? ZIMBABWE_META[university.name] : null;

  merged.push({
    id: `uni-${slug(university.name)}-${(university.alpha_two_code ?? "xx").toLowerCase()}`,
    name: university.name,
    country: university.country,
    region,
    city: zim?.city ?? university["state-province"] ?? "N/A",
    website,
    fields: zim?.fields ?? ["Various"],
    levels: zim?.levels ?? ["Varies"],
  });
  added++;
}

merged.sort((a, b) => a.name.localeCompare(b.name));

const regionCounts = {};
for (const university of merged) {
  regionCounts[university.region] = (regionCounts[university.region] ?? 0) + 1;
}

const featured = merged
  .filter((university) => university.country === "Zimbabwe")
  .map((university) => ({
    name: university.name,
    city: university.city,
    website: university.website,
  }));

writeFileSync("src/data/universities.json", JSON.stringify(merged));
writeFileSync(
  "src/data/universities-summary.ts",
  `// Generated by scripts/build-universities.mjs — do not edit by hand.
export const UNIVERSITY_COUNT = ${merged.length};
export const UNIVERSITY_REGION_COUNTS: Record<string, number> = ${JSON.stringify(regionCounts, null, 2)};
export const FEATURED_UNIVERSITIES = ${JSON.stringify(featured, null, 2)} as const;
`
);

console.log(
  `curated=${curated.length} added=${added} total=${merged.length} sizeMB=${(
    statSync("src/data/universities.json").size /
    1024 /
    1024
  ).toFixed(2)}`
);
console.log(regionCounts);
