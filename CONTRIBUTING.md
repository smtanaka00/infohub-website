# Contributing to Info Hub Zimbabwe

Thank you for helping build Info Hub Zimbabwe — *Bridging the Information Gap*.

## Getting Started
```bash
npm install
cp .env.example .env.local
npx supabase start
npx supabase migration up     # apply migrations 001–011
node scripts/seed.mjs         # local/staging demo data (never production)
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

Trusted server actions (attendance, lesson completion, rewards) and the
payments webhook need `SUPABASE_SECRET_KEY` in `.env.local`. Never expose it to
the browser.

## Project Structure
- `src/app/` — Next.js App Router pages and layouts
- `src/components/` — Reusable UI & domain components
- `src/data/` — Static datasets (`universities.json`, `universities-summary.ts`, opportunities seed)
- `supabase/migrations/` — Database schema, RLS policies and seed content
- `scripts/seed.mjs` — Local/staging tutors + demo accounts (idempotent)
- `docs/progress.json` — Lightweight machine-readable phase tracker
- `docs/phases/` — Per-phase task checklists (read only the active phase)
- `docs/adr/` — Architecture Decision Records

## Design System: Blue & Purple Editorial
See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) for the complete component, token, typography, and accessibility specification.

- **Palette (light):** Canvas (`#F8FAFC`), Surface (`#FFFFFF`), Ink (`#0F172A`), Line (`#E2E8F0`), Signal Blue (`#2563EB`), Violet (`#7C3AED`), Amber (`#F59E0B`), Deep Indigo (`#1E1B4B`)
- **Palette (dark):** Canvas (`#0B1020`), Surface (`#151C2E`), Ink (`#F1F5F9`), Line (`#334155`), Blue (`#60A5FA`), Violet (`#A78BFA`), Amber (`#FBBF24`)
- **Tokens:** components use semantic utilities only — `bg-canvas`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line`, `bg-primary`, `text-secondary`, `bg-accent-soft`, etc. No raw hex outside `globals.css` and brand SVGs.
- **Tints:** use `*-soft` tokens (`bg-primary-soft`, `bg-secondary-soft`, `bg-accent-soft`) instead of opacity modifiers; alpha is only for borders, rings and overlays.
- **Typography:** `Bricolage Grotesque` (display), `DM Sans` (body), `JetBrains Mono` (tags/deadlines)
- **Principles:** Mobile-first, low-bandwidth friendly, high contrast (WCAG AA+ in both themes), zero generic AI gradients.
- **Theming:** light/dark tokens live in `src/app/globals.css`; the user toggle persists to `localStorage["infohub-theme"]` and defaults to the OS preference.
- **SEO:** new public pages use `buildMetadata()` from `src/lib/seo.ts` and render `<PageJsonLd>`. Private/auth pages pass `noIndex: true`. Add structured data only when the page content supports it.
- **Contrast:** run `npm run check:contrast` after changing any token or adding a new text/background pair.
- **University library:** favourites/saved searches use `useStoredList()` and the keys in `src/lib/university-library.ts`; compare state stays local to the page. Never persist personally identifying data in localStorage.
- **University search:** use `searchUniversities()` from `src/lib/university-search.ts`. Only `/universities` should import the full `universities.json`; other pages use `universities-summary.ts` so the 1.17 MB dataset stays out of their bundles. Refresh data with `scripts/build-universities.mjs`.

## Workflow for Contributors & AI Agents
1. Check `docs/progress.json` to see `activePhase`.
2. Read only the corresponding `docs/phases/<activePhase>.md`.
3. Create a feature branch, implement changes, and run `npm run lint && npx tsc --noEmit && npm run check:contrast && npm run build`.
4. Update the active phase checklist and `docs/progress.json` before opening a PR.

## Data & Security Rules
- New tables/columns ship with RLS policies and indexes in the same migration.
- Public pages read PII-free views (tutor directory, anonymised referrals, linked-student basics).
- Trusted writes use server actions with explicit authorisation; never trust a
  client-supplied role, student ID, fee or donor verification flag.
- Demo accounts from `scripts/seed.mjs` are for local/staging only.
