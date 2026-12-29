# Info Hub Zimbabwe — Design System & UI Standards

This guide defines the visual language, semantic tokens, reusable components, and accessibility standards for **Info Hub Zimbabwe**. All contributors should follow these patterns so new pages and features feel cohesive across light and dark themes.

---

## 1. Core Design Principles

1. **Editorial Clarity:** Clean hierarchy, generous whitespace, and crisp hairline borders (`border-line`) instead of heavy drop shadows or generic AI gradients.
2. **Theme-Adaptive by Default:** Every surface, text, border, and brand color is backed by CSS custom properties in [`src/app/globals.css`](../src/app/globals.css). Components must use semantic Tailwind tokens—never hardcode hex values outside `globals.css` or brand SVGs.
3. **WCAG AA+ Contrast in Both Themes:** All text and interactive elements must meet ≥ 4.5:1 contrast (≥ 3:1 for UI borders/focus rings) in both light and dark modes, verified by `npm run check:contrast`.
4. **Low-Bandwidth & Mobile-First:** Prefer inline vector SVGs and lightweight static summaries over large raster assets. All interactive targets must be at least `44px` tall (`min-h-11`).

---

## 2. Color Tokens & Semantic Usage

Tokens are defined in [`:root` and `.dark`](../src/app/globals.css) and exposed to Tailwind via `@theme inline`.

### Surfaces, Text & Borders
| Semantic Class | Light Hex | Dark Hex | When to Use |
| :--- | :--- | :--- | :--- |
| `bg-canvas` | `#F8FAFC` | `#0B1020` | Page background, sticky header backdrop (`bg-canvas/90`) |
| `bg-canvas-muted` | `#EEF2FF` | `#111827` | Subtle hover states, neutral pills, secondary bands |
| `bg-surface` | `#FFFFFF` | `#151C2E` | Cards, panels, form inputs, raised containers |
| `bg-surface-raised` | `#FFFFFF` | `#1E293B` | Modals, popovers, elevated drawers |
| `text-ink` | `#0F172A` | `#F1F5F9` | Headings, primary body copy, active labels |
| `text-ink-muted` | `#475569` | `#94A3B8` | Descriptions, secondary copy, nav links |
| `border-line` | `#E2E8F0` | `#334155` | Card borders, section dividers, table rules |
| `bg-brand-deep` | `#1E1B4B` | `#080D1A` | Fixed dark sections (footer, dark media frames) |

### Brand & Status Tokens
| Role | Fill (`bg-*`) | Text on `canvas`/`surface` | Soft Tint (`bg-*-soft`) | Text on Soft Tint |
| :--- | :--- | :--- | :--- | :--- |
| **Primary (Blue)** | `bg-primary` (`#2563EB`) | `text-primary-text` | `bg-primary-soft` | `text-primary-on-soft` |
| **Secondary (Violet)** | `bg-secondary` (`#7C3AED`) | `text-secondary-text` | `bg-secondary-soft` | `text-secondary-on-soft` |
| **Accent (Amber)** | `bg-accent` (`#F59E0B`) | `text-accent-strong` | `bg-accent-soft` | `text-accent-strong` |
| **Status** | `bg-success/10` · `bg-warning/10` · `bg-danger` | `text-success` · `text-warning` · `text-danger` | — | — |

> **Important Token Rules:**
> - **Soft tints:** Always use `bg-primary-soft`, `bg-secondary-soft`, or `bg-accent-soft` instead of opacity modifiers like `bg-primary/10` for tinted badges/callouts. Reserve opacity modifiers (`/20`, `/25`, `/40`) for borders, rings, and overlays.
> - **Amber (`bg-accent`) buttons:** Amber is a light surface—pair `bg-accent` with `text-ink` at rest, and `hover:bg-accent-strong hover:text-white` on hover.
> - **Dark-mode text:** Never use `text-primary` or `text-secondary` for body/link text—use `text-primary-text` and `text-secondary-text`, which lighten automatically in `.dark` to maintain AA contrast.

---

## 3. Typography

Fonts are loaded in [`src/app/layout.tsx`](../src/app/layout.tsx) and mapped in [`src/app/globals.css`](../src/app/globals.css):

- **Display (`font-display` — `Bricolage Grotesque`):** Applied automatically to `h1`–`h4` with `letter-spacing: -0.02em`. Use `font-bold` or `font-extrabold` for page titles and hero headings.
- **Body (`font-sans` — `DM Sans`):** Default body font (`16px` / `text-base` or `text-lg` for hero leads with `leading-relaxed`).
- **Metadata & Tags (`font-mono` — `JetBrains Mono`):** Use for category eyebrows (`text-xs uppercase tracking-widest`), pill badges, deadlines, and technical stats.

---

## 4. Layout & Surface Patterns

- **Page Container:** `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`
- **Section Spacing:** `py-12 md:py-16` (or `py-14 md:py-20` for heroes), separated by `border-b border-line`.
- **Standard Card:**
  ```tsx
  <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
    {/* Card content */}
  </div>
  ```
- **Page Header Pattern:** Eyebrow `<Badge>` → `h1` in `font-display` → concise `max-w-2xl text-ink-muted` lead paragraph.

---

## 5. Reusable Components

Reuse existing primitives before building custom markup:

### Brand Logo (`src/components/brand/InfoHubLogo.tsx`)
- **`InfoHubLogo`** renders the vector circuit-brain lightbulb mark paired with editorial typography.
  - `variant`: `"horizontal"` (navbar/footer) | `"stacked"` (hero/cards) | `"mark"` (icon-only)
  - `theme`: `"light"` (adapts automatically to `.dark` via CSS vars) | `"dark"` (fixed light ink for `bg-brand-deep` footer) | `"current"`
  - `size`: `"sm"` | `"md"` | `"lg"`
  - `showTagline`: boolean (`"Bridging the Information Gap"`)
  - `decorative`: pass `true` when wrapped inside a `<Link aria-label="...">`
- **`InfoHubMark`** renders just the `64×64` SVG mark.
- Static assets: [`public/images/infohub-logo.svg`](../public/images/infohub-logo.svg) and [`src/app/icon.svg`](../src/app/icon.svg).

### Buttons (`src/components/ui/Button.tsx`)
- **`ButtonLink`** (`href`, `variant`, `className`):
  - Variants: `"primary"` | `"secondary"` | `"accent"` | `"neutral"` | `"ghost"` | `"danger"`
  - Enforces `min-h-11`, `rounded-xl`, `px-5 py-2.5`, and tactile `active:scale-[0.99]`.

### Badges (`src/components/ui/Badge.tsx`)
- **`Badge`** (`variant`, `className`):
  - Variants: `"primary"` | `"secondary"` | `"accent"` | `"neutral"` | `"success"` | `"warning"`
  - Uses `font-mono text-xs` with contrast-verified soft backgrounds and `*-on-soft` text.

### Theme & Chrome
- **Theme State:** [`ThemeProvider`](../src/components/theme/ThemeProvider.tsx) (`useTheme()`) and [`ThemeToggle`](../src/components/theme/ThemeToggle.tsx) persist user preference to `localStorage["infohub-theme"]` and sync `<meta name="theme-color">`.
- **Global Chrome:** [`SiteHeader`](../src/components/layout/SiteHeader.tsx) (sticky glass header + accessible modal mobile drawer) and [`SiteFooter`](../src/components/layout/SiteFooter.tsx) (deep indigo `bg-brand-deep` footer).
- **SEO:** Public pages must export metadata via `buildMetadata()` from `src/lib/seo.ts` and render `<PageJsonLd />`. Private/portal/auth pages must set `noIndex: true`.

---

## 6. Accessibility Checklist

- **Focus Rings:** Every interactive link, button, and input must have a visible focus indicator:
  ```
  focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas
  ```
  *(On `bg-brand-deep` dark surfaces, use `focus-visible:ring-accent focus-visible:ring-offset-brand-deep`.)*
- **Touch Targets:** Minimum `44×44px` (`min-h-11` / `h-11 w-11`) on all buttons, nav items, and footer links.
- **Landmarks & Labels:** Provide `aria-label` on `<nav>` regions, icon-only buttons, and logo links (`decorative` on the inner SVG).
- **Drawers & Modals:** Support `Escape` to close, `Tab` focus trapping, outside-click dismissal, and body scroll locking (see [`SiteHeader.tsx`](../src/components/layout/SiteHeader.tsx) as the reference implementation).

---

## 7. Pre-PR Verification

Run all four checks before opening a pull request (requires Node `>= 20.9.0`, see `.nvmrc`):

```bash
npm run lint && npx tsc --noEmit && npm run check:contrast && npm run build
```
