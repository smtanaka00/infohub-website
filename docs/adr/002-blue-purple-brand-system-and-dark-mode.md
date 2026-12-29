# ADR 002: Blue & Purple Brand System and Theme-Aware Design Tokens

**Date:** 2026-12-28
**Status:** Accepted (stakeholder approved palette direction on 2026-12-28)
**Supersedes:** The palette portion of the "Editorial Youth-Hub" design system in `CONTRIBUTING.md` (typography and layout principles are retained)
**Related:** [Phase 8 spec](../phases/phase-8.md)

## Context

Stakeholders have confirmed the team colours are **blue and purple**. The current site uses a warm Editorial Youth-Hub palette (Deep Forest `#0F3D2E`, Terracotta `#D96B27`, Sun Gold `#E8A838`, Warm Cream `#FAF8F5`). Keeping that palette would contradict the brand.

At the same time the site needs:
- a **user-selectable night mode** (dark theme),
- WCAG AA contrast in both themes,
- a palette that scales to 23 routes and future dashboards,
- no per-component duplication of dark-mode styles,
- a mechanical, low-risk migration path for ~700 existing colour utilities.

## Decision

### 1. Brand core

| Role | Light | Dark (text) | Dark (solid) |
| :--- | :--- | :--- | :--- |
| Primary — blue (solid) | `#2563EB` | `#2563EB` | `#2563EB` |
| Primary — blue (text) | `#2563EB` | `#60A5FA` | — |
| Secondary — purple (solid) | `#7C3AED` | `#7C3AED` | `#7C3AED` |
| Secondary — purple (text) | `#7C3AED` | `#A78BFA` | — |
| Accent — amber | `#F59E0B` | `#FBBF24` | `#B45309` |
| Deep brand — indigo | `#1E1B4B` | `#080D1A` | — |

Amber is retained **only** as a supporting accent (logo spark, decorative rule, highlight badge). Blue is the action colour; purple is the programme/secondary colour. Status colours (success/warning/danger/info) are separate from the brand hues.

### 2. Semantic token contract

All components consume semantic Tailwind utilities backed by CSS variables:

```
canvas, canvas-muted, surface, surface-raised,
ink, ink-muted, ink-on-soft, line,
primary, primary-hover, primary-soft, primary-text, primary-on-soft,
secondary, secondary-hover, secondary-soft, secondary-text, secondary-on-soft,
accent, accent-strong, accent-soft,
brand-deep, support,
success, warning, danger
```

`globals.css` defines the light values on `:root` and dark values on `.dark`, then exposes them through Tailwind 4's `@theme inline`. Because the utilities point at variables, **one component class works in both themes** — no `dark:` duplication for semantic colours.

`@custom-variant dark (&:where(.dark, .dark *));` remains available for non-colour cases (image treatment, shadows, invert).

### 3. Dark mode mechanism

- Class-based (`.dark` on `<html>`), not only `prefers-color-scheme`, because the user must be able to override the OS.
- A tiny inline script in the root layout sets the class before first paint from `localStorage["infohub-theme"]` or the OS preference → **no flash of wrong theme**.
- A `ThemeProvider` / `useTheme` hook owns `light | dark | system`, persists explicit choices, and listens to OS changes while in `system`.
- A header `ThemeToggle` (desktop icon + mobile labelled row) is the only UI entry point in this phase.
- `color-scheme` and `viewport.themeColor` are set for native form controls, scrollbars and mobile browser chrome.
- Without JavaScript the site stays on the light tokens; dark mode depends on the inline script. This is acceptable because the application is a JS-rendered Next.js app, and the fallback is a readable light theme rather than an unstyled page.

### 4. Full rename, no legacy aliases

Old utilities are migrated to new semantic names and then removed:

```
cream→canvas  sand→canvas-muted  stone→line
forest→primary  forest-hover→primary-hover
terracotta→secondary  gold→accent / accent-strong
```

Keeping the old names mapped to blue/purple values was rejected because the names would lie about the colour and confuse future contributors. Opacity tints (`bg-forest/10`) are replaced with explicit `*-soft` tokens so contrast is theme-controlled rather than accidental.

### 5. Brand assets

- The existing circuit-lightbulb mark is **recoloured, not redesigned**: blue primary stroke, purple neural nodes, amber spark.
- `icon.svg` and `favicon.ico` are regenerated in the new palette.
- The mark exposes `light | dark | current` themes so it works on cream/white and deep-indigo/dark surfaces.

## Contrast evidence (WCAG 2.1)

| Pair | Ratio | Verdict |
| :--- | :--- | :--- |
| `#2563EB` on `#FFFFFF` | 5.17:1 | AA normal text |
| `#FFFFFF` on `#2563EB` | 5.17:1 | AA normal text |
| `#7C3AED` on `#FFFFFF` | 5.70:1 | AA normal text |
| `#FFFFFF` on `#7C3AED` | 5.70:1 | AA normal text |
| `#B45309` on `#FFFFFF` | 5.02:1 | AA normal text |
| `#0F172A` on `#F8FAFC` | 17.06:1 | AAA |
| `#475569` on `#F8FAFC` | 7.24:1 | AAA |
| `#334155` on `#DBEAFE` | 8.49:1 | AAA |
| `#CBD5E1` on `#1E3A8A` | 6.98:1 | AA |
| `#F1F5F9` on `#0B1020` | 17.28:1 | AAA |
| `#94A3B8` on `#0B1020` | 7.38:1 | AAA |
| `#60A5FA` on `#0B1020` | 7.45:1 | AAA |
| `#A78BFA` on `#0B1020` | 6.96:1 | AAA |
| `#FBBF24` on `#0B1020` | 11.34:1 | AAA |

Note: `#FFFFFF` on `#3B82F6` (blue-500) is **3.68:1** and therefore rejected for normal text/buttons; solid blue buttons use `#2563EB` in both themes. Text-on-soft pairs are `#1D4ED8`/`#93C5FD` on primary-soft and `#6D28D9`/`#C4B5FD` on secondary-soft (5.49:1 / 5.74:1 and 5.98:1 / 5.93:1).

## Consequences

**Positive**
- Brand alignment across all 23 routes and future portals.
- One semantic token layer; new components inherit light/dark automatically.
- Contrast is testable and enforceable (`scripts/check-contrast.mjs`).
- Removes misleading colour names before the codebase grows.

**Negative / costs**
- Large mechanical diff (~700 utility occurrences, 31 files) — mitigated by the mapping table and per-route screenshots.
- Dark mode adds a client provider + inline script (~1 KB) — accepted; no `next-themes` dependency needed.
- Warm photography may need overlays or cool-toned replacements.
- Jitsi's embedded UI has its own theme and cannot fully follow ours — documented exception.

## Alternatives considered

1. **Remap old token values only** (forest→blue, etc.) — smallest diff, but names become lies and dark mode still needs per-token work. Rejected.
2. **Use `dark:` variants everywhere** — explicit but doubles every colour class and invites drift. Rejected in favour of variable-driven semantic utilities.
3. **Add `next-themes`** — mature, but the required behaviour is small; a local provider avoids a dependency and gives full control of the no-flash script. Rejected for now.
4. **Blue/purple gradient brand** — conflicts with the project's "zero generic AI gradients" principle and hurts text contrast. Rejected.
5. **System-preference-only dark mode** — no user override, which stakeholders explicitly asked for. Rejected.

## Implementation notes

- Do not use `/opacity` modifiers for brand tints; use `*-soft`.
- Do not introduce raw hex in components; add a token instead.
- Every new colour pair must be added to the contrast script before use.
- Update `CONTRIBUTING.md` in the same slice that lands the tokens, not before.
