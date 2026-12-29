# Phase 9: University Search 2.0

**Status:** Done
**Depends on:** Phase 8 (brand, dark mode, responsive, SEO)
**Spec owner:** Public platform / data
**Tracker:** `docs/progress.json`

## Goal

Turn the old 1,610-row, US/Europe-heavy college tab into a dedicated, Zimbabwe-first university directory with a much broader list, relevance-ranked search, typo tolerance, real filters, shareable URLs, and a mobile layout that gets users to results quickly.

## 1. Data

- Merged the original curated **1,610** institutions with **3,749** Africa/Asia entries from the public [Hipolabs university-domains-list](https://github.com/Hipo/university-domains-list) dataset.
- Total: **5,356** institutions.
  - Africa **598** (including **15 in Zimbabwe**)
  - Asia **3,151**
  - USA **600**
  - Europe **600**
  - UK **193**
  - Canada **156**
  - Australia **58**
- Enriched all 15 Zimbabwean institutions with city, fields and levels (e.g. UZ: Medicine, Law, Engineering; NUST: Engineering, Applied Science; HIT: IT, Biotechnology).
- New directory entries use `fields: ["Various"]` and `levels: ["Varies"]` because programme data is not available for every institution. The UI labels these honestly and still allows name/country/city search.
- Dataset lives in `src/data/universities.json`; the small summary (`UNIVERSITY_COUNT`, region counts, featured Zimbabwe universities) lives in `src/data/universities-summary.ts`.
- `scripts/build-universities.mjs` regenerates both files from the curated seed and the source JSON.

## 2. Search engine (`src/lib/university-search.ts`)

- Normalises accents, punctuation and case.
- Multi-token **AND** matching: every query token must match name, alias, country, region, city, field or level.
- Relevance scoring: exact name > name prefix > name contains > alias > country > region > city > field > level > fuzzy name.
- Typo tolerance via bounded Levenshtein distance (e.g. `universty` still finds universities).
- Country aliases (`UK`, `USA`, `UAE`, `Zim`, `RSA`) and Zimbabwe university aliases (`UZ`, `NUST`, `MSU`, `HIT`, `CUT`, `BUSE`, `GZU`, `LSU`, `ZOU`, `WUA`, `ZEGU`).
- Zimbabwe-first ranking boost, then the rest of Africa, then global results, so the default view is useful.
- Filters: region, country (cascades from region), field, level, sort (best match / name / country).
- Quick filters: Zimbabwe, South Africa, Africa, UK, USA, Canada, Australia, Asia.
- Shareable URL state (`q`, `region`, `country`, `field`, `level`, `sort`, `page`) via `history.replaceState`, restored on load and browser back/forward.
- 24 results per page, result range, page count, previous/next, empty state with recovery CTA.

## 3. Integration

- New dedicated route **`/universities`** with metadata, canonical, `CollectionPage` + `BreadcrumbList`, and a `CollegeOrUniversity` ItemList for featured Zimbabwe universities.
- `/resources` keeps a lightweight **university search teaser** (mini GET form + quick links) that sends users to `/universities`; the 1.17 MB dataset is no longer shipped on `/resources`.
- Homepage, footer and primary navigation link to `/universities`.
- `sitemap.xml` includes `/universities`; `WebSite` JSON-LD now exposes a `SearchAction` targeting `/universities?q=...`.
- `README`/`CONTRIBUTING` document the data source, refresh script and search architecture.

## 4. Responsive & accessibility

- Desktop: search + 5 filters in one row at `xl`; results 3 columns.
- Tablet: 2-column filters and cards.
- Mobile: search + quick filters visible; the five selects collapse behind a **Filters (n)** toggle; results 1 column; 44px controls.
- All selects/input have labels; results count is an `aria-live` status; quick filters use `aria-pressed`; empty state has a clear action.

## 5. Verification

- `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run check:contrast` — clean (28/28 contrast pairs).
- Lighthouse `/universities`: **Performance 100, Accessibility 100, Best Practices 100, SEO 100**.
- Lighthouse `/resources`: **100/100/100/100**.
- Overflow audit: `/universities` and `/resources` at 320/390/768/1024/1280/1440/1920 → zero horizontal overflow.
- Search checks: `zimbabwe` → 15; `uk` → 193; `medicine` → 462; `universty` → typo-tolerant; `nust` → NUST first; `uz` → University of Zimbabwe; `uk medicine` → UK medicine results; `harare` → 5; `bachelor` → 823; nonsense → empty state.
- Deep link `/universities?q=medicine&country=Zimbabwe` restores both fields and returns 1 result.
- Resources teaser submits to `/universities?q=harare` and returns 5 results.
- Pagination updates URL (`?q=university&page=2`).

## 6. Known limitations

- Programme filters only apply to institutions with detailed programme data; new directory entries display “Programme details vary”.
- Data refresh is manual (run the build script) rather than a live feed.
- Favourites, saved searches and comparison were added in Phase 10 (browser localStorage).
- Search runs client-side over 5,356 rows; this is fast and keeps the page static, but a future 50k+ dataset would need a server/edge search endpoint.
- Directory entries should always be verified on the official university website (shown in the page disclaimer).
