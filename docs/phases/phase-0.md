# Phase 0: Foundation, Design System & Progress Architecture

**Goal:** Replace legacy static HTML boilerplate with a clean, maintainable Next.js + TypeScript + Tailwind CSS foundation using the **Editorial Youth-Hub** design system.

## Tasks
- [x] Archive legacy static HTML/CSS/JS to `_legacy/` while preserving `images/`, `brochures/`, and `colleges.json`
- [x] Implement zero-context-bloat progress tracker (`docs/progress.json`, `docs/ROADMAP.md`, `docs/adr/`, `CONTRIBUTING.md`)
- [x] Scaffold Next.js (App Router, TypeScript, Tailwind CSS, ESLint)
- [x] Migrate `images/`, `brochures/`, and `colleges.json` into `public/` and `src/data/`
- [x] Implement Editorial Youth-Hub design tokens (`globals.css`, typography: `Bricolage Grotesque`, `DM Sans`, `JetBrains Mono`)
- [x] Build shared layout primitives (`SiteHeader`, `SiteFooter`, `Container`, `Badge`, `Button`)
- [x] Verify `npm run lint` and `npm run build` pass cleanly
