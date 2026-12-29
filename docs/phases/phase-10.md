# Phase 10: Saved Universities, Saved Searches & Comparison

**Status:** Done
**Depends on:** Phase 9 (University Search 2.0)
**Tracker:** `docs/progress.json`

## Goal

Let students keep a shortlist without creating an account: save universities, save useful searches, and compare up to three institutions side by side. Everything stays in the browser via localStorage.

## 1. Saved universities (favourites)

- Heart button on every university card, with `aria-pressed` and a descriptive label.
- Saved IDs persist in `localStorage["infohub-university-favorites-v1"]`.
- **Saved (n)** chip filters the directory to saved institutions; empty state explains how to save one.
- Favourites survive reloads and sync across tabs via a `storage` event.
- Removing a favourite while the Saved filter is active updates the result set immediately.

## 2. Saved searches

- **Save search** button in the results toolbar captures query, region, country, field, level and sort.
- Auto-generated name (e.g. `medicine · Zimbabwe`) shown in a saved-searches panel.
- Panel supports **apply** and **delete**; max 12 saved searches (oldest dropped).
- Persists in `localStorage["infohub-university-saved-searches-v1"]`.
- Current search is detected and the button shows **Search saved** instead of duplicating.

## 3. Comparison

- **Compare** button on each card; selection capped at **3** universities.
- Fixed bottom bar shows selected chips, remove buttons, **Clear**, and **Compare**.
- **Compare** opens a native `<dialog>` with a table: Country, Region, City, Fields, Levels, Website.
- Dialog supports Escape, backdrop click and a close button; native modal focus handling.
- Compare selection is session-only (not persisted) to avoid stale IDs.
- Cards disabled at the 3-item limit; the bar explains the count.

## 4. Architecture

- `src/hooks/useStoredList.ts` — `useSyncExternalStore`-based localStorage list with same-tab and cross-tab sync.
- `src/lib/university-library.ts` — storage keys, `SavedSearch` type, name builder, equality check, ID creation.
- All state stays inside `/universities`; `/resources` remains a lightweight teaser and does not ship the dataset or library state.
- No database, auth or API changes.

## 5. Verification

- `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run check:contrast` — clean.
- Lighthouse `/universities`: **100 Performance · 100 Accessibility · 100 Best Practices · 100 SEO**.
- Browser checks:
  - Save first card → heart pressed, `Saved (1)`, persists after reload.
  - Saved filter → 1 card; toggling off restores all.
  - Save `medicine` search → panel item `medicine`; clear; apply → query restored and 462 results; delete → 0 stored.
  - Compare two cards → bar `Compare (2/3)`; dialog opens with 3 columns and 6 rows; Escape closes.
  - Mobile 390: no horizontal overflow; Saved chip visible.
- All controls are keyboard operable with visible focus rings.

## 6. Known limitations

- Saved items live in the browser only; they do not sync to a student account or across devices.
- Compare selections reset on reload.
- Saved searches cap at 12 and are not editable/renamable (delete and re-save).
- Programme filters still only apply to institutions with detailed programme data (see Phase 9).
