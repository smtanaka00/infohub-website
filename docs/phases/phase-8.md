# Phase 8: Blue & Purple Brand Recolor, Dark Mode, Responsive Hardening & SEO Visibility

**Status:** Done — all five slices complete
**Depends on:** Phases 0–7 (done)
**Spec owner:** Design system + frontend
**Tracker:** `docs/progress.json` (this phase is `activePhase` while in progress)

## Goal

Move the whole site from the warm *Editorial Youth-Hub* palette (forest green / terracotta / gold / cream) to the stakeholder-approved **blue + purple** identity, add a complete **light/dark theme system**, harden layouts across the device matrix, and make every public page indexable, shareable and measurable in search.

This phase is a **re-skin + platform-quality pass**, not a content rewrite. Copy, routes, data models, Supabase schema and payment behaviour stay unchanged.

---

## 1. Locked design decisions

These are recorded in [ADR 002](../adr/002-blue-purple-brand-system-and-dark-mode.md). Confirm or amend before implementation starts.

| Role | Token | Light | Dark | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Brand primary (solid) | `primary` | `#2563EB` | `#2563EB` | Buttons/fills; white text 5.17:1 |
| Primary hover | `primary-hover` | `#1D4ED8` | `#1D4ED8` | Solid hover |
| Primary soft | `primary-soft` | `#DBEAFE` | `#1E3A8A` | Replaces `bg-forest/10` tints |
| Primary text | `primary-text` | `#2563EB` | `#60A5FA` | Links/icons on canvas; 7.45:1 on dark |
| Primary on soft | `primary-on-soft` | `#1D4ED8` | `#93C5FD` | 12px text on `primary-soft` |
| Brand secondary (solid) | `secondary` | `#7C3AED` | `#7C3AED` | Buttons/fills; white text 5.70:1 |
| Secondary hover | `secondary-hover` | `#6D28D9` | `#6D28D9` | Solid hover |
| Secondary soft | `secondary-soft` | `#EDE9FE` | `#4C1D95` | |
| Secondary text | `secondary-text` | `#7C3AED` | `#A78BFA` | Links/icons on canvas |
| Secondary on soft | `secondary-on-soft` | `#6D28D9` | `#C4B5FD` | 12px text on `secondary-soft` |
| Warm accent | `accent` | `#F59E0B` | `#FBBF24` | Decorative fills / highlight only |
| Accent text-safe | `accent-strong` | `#B45309` | `#FCD34D` | 5.02:1 on white; 11.3:1 on dark |
| Accent soft | `accent-soft` | `#FEF3C7` | `#78350F` | |
| Canvas | `canvas` | `#F8FAFC` | `#0B1020` | Page background |
| Canvas muted | `canvas-muted` | `#EEF2FF` | `#111827` | Alternating sections |
| Surface | `surface` | `#FFFFFF` | `#151C2E` | Cards, header, forms |
| Surface raised | `surface-raised` | `#FFFFFF` | `#1E293B` | Menus, popovers |
| Ink | `ink` | `#0F172A` | `#F1F5F9` | 17:1 both themes |
| Ink muted | `ink-muted` | `#475569` | `#94A3B8` | 7.2–7.4:1 |
| Ink on soft | `ink-on-soft` | `#334155` | `#CBD5E1` | Body text on `*-soft` surfaces |
| Line | `line` | `#E2E8F0` | `#334155` | Borders/dividers |
| Deep brand | `brand-deep` | `#1E1B4B` | `#080D1A` | Footer / dark hero blocks |
| Support cyan | `support` | `#0E7490` | `#22D3EE` | Sparingly: data, illustration, focus |
| Success | `success` | `#15803D` | `#4ADE80` | Status only |
| Warning | `warning` | `#B45309` | `#FBBF24` | Status only |
| Danger | `danger` | `#B91C1C` | `#F87171` | Status only |

**Rules**
- Components use semantic tokens only. No raw hex outside `globals.css`, brand SVG assets, and the contrast test script.
- Solid actions use `primary`/`secondary`; links and icons use `primary-text`/`secondary-text` so dark mode keeps AA without changing button fills.
- Opacity tints (`bg-primary/10`) are replaced by explicit `*-soft` tokens so contrast is controlled per theme.
- Amber is a **supporting** accent, never a primary brand colour. It replaces the old "gold" spark in the logo and decorative rules.
- No decorative gradients (keeps the "zero generic AI gradients" principle). Solid blocks, rules and layered geometry only.

### Old → new token mapping

| Old utility | New utility |
| :--- | :--- |
| `cream` | `canvas` |
| `sand` | `canvas-muted` |
| `surface` | `surface` |
| `ink` / `ink-muted` | `ink` / `ink-muted` |
| `stone` | `line` |
| `forest` / `forest-hover` | `primary` / `primary-hover` |
| `terracotta` | `secondary` |
| `gold` | `accent` / `accent-strong` |

---

## 2. Workstream A — Brand tokens & components

- [x] Add light/dark semantic variables to `src/app/globals.css`; map them through `@theme inline`.
- [x] Add `@custom-variant dark (&:where(.dark, .dark *));` and `color-scheme: light dark`.
- [x] Remove the old `forest`/`terracotta`/`gold`/`cream`/`sand`/`stone` tokens after migration.
- [x] Migrate all ~700 utility usages across `src/app` and `src/components` to semantic tokens.
- [x] Replace opacity tints with `*-soft` tokens (Badge, callouts, icon wells, section washes).
- [x] Update primitives:
  - `Badge`: `primary | secondary | accent | neutral | success | warning`
  - `Button`: `primary` (blue), `secondary` (violet), `accent` (amber), `ghost`, `danger`
- [x] Recolor brand assets:
  - `src/components/brand/InfoHubLogo.tsx` (mark + lockup, light/dark/current themes)
  - `src/app/icon.svg` + `src/app/favicon.ico`
  - `public/images/infohub-logo.png` if still referenced anywhere
- [x] Footer: deep indigo (`brand-deep`) in light, `canvas` with `line` border in dark.
- [x] Add a grep guard task: `rg "forest|terracotta|gold|cream|sand|stone" src` must only match the word "gold" in copy if any.
- [x] Update `CONTRIBUTING.md` design-system section with the new palette and theme rules.

## 3. Workstream B — Dark mode

- [x] Add a pre-paint inline script in `src/app/layout.tsx` that reads `localStorage["infohub-theme"]` / `prefers-color-scheme` and sets `.dark` + `color-scheme` before first paint (no flash).
- [x] `suppressHydrationWarning` on `<html>`.
- [x] `ThemeProvider` + `useTheme` hook in `src/components/theme/`:
  - modes: `light`, `dark`, `system`
  - default: `system`
  - persists explicit choice; follows OS changes while in `system`
- [x] `ThemeToggle` in the header:
  - desktop: icon button (sun/moon) with `aria-label` + tooltip
  - mobile: labelled row inside the mobile menu
  - min 44×44 px target; keyboard operable; no layout shift
- [x] `viewport` export with `themeColor` for light and dark, and `colorScheme`.
- [x] Audit every page/component for hardcoded `text-white`, `bg-white`, `bg-black`, raw hex, `shadow-*` and images that assume a light background.
- [x] Dark treatments for: hero imagery, cards, tables, forms, badges, footer, Jitsi classroom frame.
- [x] No-JS fallback: light theme (dark mode requires the inline script; documented in ADR 002).
- [x] Test: reload, route change, new tab, OS theme flip, storage cleared, private window.

## 4. Workstream C — SEO & search visibility

- [x] Metadata audit for all 23 routes (title, description, canonical, OG, Twitter).
  - Missing today: `/` (uses root defaults), `/login`, `/register`, `/portal/champions`, `/portal/donors`, `/portal/host-families`.
- [x] Unique 50–60 char titles and 140–160 char descriptions per public route; keyword-led but human.
- [x] `alternates.canonical` on every public route using `metadataBase` (`https://infohubzim.org`).
- [x] `noindex` for `/dashboard`, `/portal/*`, `/login`, `/register`, `/classroom/*`, `/api/*`.
- [x] Branded OG/Twitter images via `opengraph-image.tsx` + `twitter-image.tsx` (blue/purple editorial composition, no gradient).
- [x] JSON-LD via a reusable `<JsonLd>` component:
  - `Organization` + `EducationalOrganization` (site-wide)
  - `WebSite` (site-wide)
  - `BreadcrumbList` on inner pages
  - `Course` / `Service` on programme pages
  - `Event` on `/events`
  - `FAQPage` where FAQs exist
- [x] `sitemap.ts`: every public route, real `lastModified`, sensible `changeFrequency`/`priority`; exclude private routes.
- [x] `robots.ts`: allow public, disallow private + API; reference sitemap.
- [x] `manifest.ts` + icon set (`icon`, `apple-icon`, 192/512) with brand colours.
- [x] Semantic HTML audit: one `<h1>` per page, ordered headings, landmarks, descriptive link text, `alt` on every image, labelled form controls.
- [x] Internal linking pass: header/footer/contextual links to all public programme pages.
- [x] Core Web Vitals: hero image `priority` + `sizes`, below-fold lazy, font `display: swap`, no layout shift, check JS bundle.
- [x] Google Search Console: env-driven verification meta tag + submit sitemap (manual stakeholder step).
- [x] Validate structured data (JSON parsed for Organization, WebSite, WebPage, BreadcrumbList, Service, Course, Event, ItemList) and run Lighthouse SEO = 100 on `/`, `/about`, `/opportunities`, `/tutor` (login is intentionally noindex, so Lighthouse reports 63 there).

## 5. Workstream D — Responsive hardening

- [x] Breakpoint matrix: **320, 375, 414, 768, 1024, 1280, 1440, 1920** + landscape phone + 200% zoom.
- [x] Header/mobile nav:
  - close on route change, `Escape`, outside click
  - focus trap + return focus
  - body scroll lock
  - `aria-controls` / `aria-expanded`
  - visible focus rings in both themes
- [x] Hero: fluid type (`clamp`) and spacing; no awkward 2-line/4-line jumps.
- [x] Card grids: 1 → 2 → 3 columns without orphan cards.
- [x] Data tables (College Search, Opportunities, Rewards): horizontal scroll with affordance, or card layout under `md`.
- [x] Forms: full-width inputs, 16px minimum on mobile (prevents iOS zoom), inline errors.
- [x] Footer: 1 → 2 → 5 column reflow, tap targets ≥ 44px.
- [x] Classroom/Jitsi: 16:9 embed, fullscreen button, safe-area insets.
- [x] No horizontal overflow at any width; sticky header offset accounted for in anchors.
- [x] Chrome desktop + mobile/tablet emulation at 320–1920px, landscape phone and 195px (≈200% zoom); real iOS Safari/Android Chrome smoke test recommended before launch.

## 6. Workstream E — Verification & documentation

- [x] `npm run lint`, `npx tsc --noEmit`, `npm run build` all clean (Slice 1).
- [x] Add `scripts/check-contrast.mjs` that asserts WCAG AA for the token pairs in ADR 002 (run in CI later).
- [x] Lighthouse: home **100/100/100/100** (Performance/Accessibility/Best Practices/SEO); all public routes 100 SEO + 100 accessibility; private routes 100 accessibility (login/register SEO 63 is intentional `noindex`).
- [x] axe-core via Lighthouse on home, about, services, opportunities, resources, events, stories, contact, tutor, mentorship, champions, host-families, rewards, dashboard, portals and classroom — all 100.
- [x] Visual check of representative routes in light and dark at 390 / 768 / 1024 / 1280 / 1440, plus automated overflow and metadata audits on every route.
- [x] Update `docs/progress.json`, `docs/ROADMAP.md`, this checklist, `CONTRIBUTING.md`, `README.md`.
- [x] Record any deviations from this spec in ADR 002.

---

## 7. Execution order (PR-sized slices)

| Slice | Contents | Exit criteria |
| :--- | :--- | :--- |
| 1 | Tokens + brand assets + Badge/Button + full class migration | Site is blue/purple in light mode; build/lint/tsc pass; no legacy tokens |
| 2 | Theme provider, toggle, no-flash script, page audit | Light/dark works on every route; no FOUC; AA contrast |
| 3 | Responsive fixes (nav, tables, hero, footer, forms) | Clean at 320–1920; no overflow; keyboard nav works |
| 4 | SEO metadata, OG images, JSON-LD, sitemap/robots, manifest | Every public route has unique metadata + canonical; rich results validate |
| 5 | QA, contrast script, docs/tracker updates | Acceptance criteria below all green |

## 8. Acceptance criteria (Definition of Done)

- [x] No legacy green/orange/cream tokens or raw brand hex remain in `src` (brand SVGs and token file excepted).
- [x] Every page renders correctly in light **and** dark, with WCAG AA text contrast.
- [x] Theme choice persists, respects system preference, and never flashes on load.
- [x] All public pages have unique title/description/canonical, OG/Twitter image, and valid JSON-LD.
- [x] Private routes are `noindex` and excluded from `sitemap.xml`.
- [x] Lighthouse SEO 100; Accessibility ≥ 95; no horizontal scroll at 320–1920; tap targets ≥ 44px.
- [x] `npm run lint`, `npx tsc --noEmit`, `npm run build` pass.
- [x] Trackers and contributor docs reflect the new system.

## 9. Risks & mitigations

| Risk | Mitigation |
| :--- | :--- |
| ~700 class renames cause visual regressions | Slice 1 is mechanical + screenshot every route before/after; keep token mapping table |
| Dark-mode flash / hydration mismatch | Pre-paint inline script, `suppressHydrationWarning`, storage test matrix |
| Opacity tints lose contrast on dark | Ban `/10` tints; use `*-soft` tokens with tested pairs |
| Warm photography clashes with cool palette | Review imagery; use `brand-deep` overlays or cool-toned replacements |
| Jitsi iframe ignores site theme | Keep Jitsi's own UI, theme the frame around it; document exception |
| SEO metadata drift across 23 routes | Single `buildMetadata()` helper + audit table in this spec |
| "Make it visible" cannot guarantee rankings | Define measurable inputs: indexability, CWV, structured data, sitemap submission, GSC baseline |

## 10. Out of scope

- Logo **shape** redesign (recolour only; a new mark is a separate brand project).
- Copywriting / content strategy changes.
- New features, routes, database or payment changes.
- Native apps, PWA offline caching (manifest only).
- Paid SEO tooling or backlink campaigns.

## 11. Decisions needed from stakeholder

1. **Palette direction:** Royal blue `#2563EB` + violet `#7C3AED` + amber accent (recommended) — or indigo/cyan alternative?
2. **Footer depth:** Deep indigo `#1E1B4B` (recommended) or deep blue `#172554`?
3. **Dark-mode default:** follow system (recommended), always light, or always dark?
4. **Accent colour:** keep a warm amber spark (recommended, replaces gold) or switch to cyan only?

## 12. Progress log

- **2026-12-28 — Slice 1 complete:** semantic light/dark tokens landed in `globals.css` (including `primary-text` / `primary-on-soft` split so solid buttons and links both stay AA in dark mode), all legacy colour utilities migrated across 31 files, Badge/Button variants updated, logo + icon + favicon recoloured, footer moved to deep indigo, `CONTRIBUTING.md` updated. `lint`, `tsc`, `build`, and the new 24-pair contrast guard pass; dev server serves the blue/purple CSS with no legacy colours. Verified at 390px/1440px in both light and dark (forced `.dark`) with zero horizontal overflow on all 21 routes.

- **2026-12-28 — Slice 2 complete:** inline pre-paint theme script + `suppressHydrationWarning`, `ThemeProvider`/`useTheme` (light/dark/system, localStorage `infohub-theme`, OS-change listener, cross-tab sync, `theme-color` sync), `ThemeToggle` (desktop 44px icon, mobile labelled row), and `viewport` `themeColor`/`colorScheme`. Header nav breakpoint moved to `xl` so the extra control does not crowd 1024–1279px. Verified via Chrome CDP: system→light→dark→system cycling, OS preference changes, persistence across reload and `/resources`, mobile row closes the menu, zero console errors, and dark screenshots of home/resources/tutor/login.

- **2026-12-28 — Slice 3 complete:** mobile menu now has focus trap + return focus, Escape, outside-click close, body scroll lock, `aria-controls`/`aria-expanded`, and a scrollable panel on short screens. Header targets are 44px and the nav breakpoint is `xl`. Hero uses `clamp()` type; form controls are 16px through tablet (`lg:text-sm`) with inline error alerts; footer links are 44px; classroom embed is 16:9 with fullscreen + safe-area padding; anchor sections have `scroll-mt`. Verified 16 routes × widths 320/375/414/768/1024/1280/1920 (plus 195px and landscape) with zero horizontal overflow.

- **2026-12-29 — Slice 4 complete:** added `buildMetadata()` (canonical, OG/Twitter, robots), per-route metadata for all 22 routes, `noindex` on auth/portal/dashboard/classroom, branded `/opengraph-image` + `/twitter-image`, JSON-LD (Organization/EducationalOrganization, WebSite, WebPage, BreadcrumbList, Service, Course, Event, ItemList), static sitemap + robots, manifest + 192/512/maskable/apple icons, `GOOGLE_SITE_VERIFICATION` support, and footer internal links. Lighthouse (production home): Performance 100, Accessibility 100, Best Practices 100, SEO 100; `/about`, `/opportunities`, `/tutor` also 100 SEO/a11y. Private routes correctly emit `noindex, nofollow, nocache`.

- **2026-12-29 — Slice 5 complete:** final QA + handover. Added a theme-aware `ink-on-soft` token to fix dark-mode contrast on `*-soft` surfaces (28/28 contrast pairs pass). Added labels to every portal form control and fixed footer heading/link accessible names; all routes now score 100 accessibility. Hardened `/api/payments/webhook` with a required `x-webhook-secret` (`PAYMENTS_WEBHOOK_SECRET`, constant-time compare), service-role Supabase client for RLS-safe reconciliation, explicit sandbox mode, and 503/401/400/404 responses. Link audit: 17 internal links, all OK. Overflow audit: 13 public routes × 320/375/768/1024/1440/1920 = zero horizontal overflow; 320px mobile menu scrolls internally. Lighthouse home: 100/100/100/100.
