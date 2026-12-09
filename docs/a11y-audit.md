# Responsive + accessibility check (Session 6)

Scope: the marketplace and listing detail screens in `client/src`.
Automated evidence: `e2e/a11y.spec.ts` (axe-core, WCAG 2 A/AA, only serious/critical
failures block) and a 375 px viewport test that also checks for horizontal scrolling.

## Checklist

| Check | Result | How |
|---|---|---|
| Works at 375 px wide | Pass | Playwright 375×740; form, filters and search visible; `scrollWidth <= innerWidth` |
| All controls reachable with Tab, visible focus | Pass | Global `:focus-visible` outline; skip link is the first tab stop |
| Every input has a label | Pass | Visible `<label>` for form fields; `aria-label` on the filter/search controls |
| Text contrast | Pass | axe WCAG AA scan: 0 serious/critical violations; palette checked in tokens |
| Images have alt text | Pass | Card/detail photos use the listing title; decorative emoji are `aria-hidden` |
| Landmarks and headings | Pass | `header`, `nav`, `main#main`, `footer`; one `h1` per screen, cards use `h3` |
| State is announced | Pass | Save buttons use `aria-pressed`; result count is an `aria-live="polite"` region |

## Issues found and fixed (top 5)

1. **Filter selects had no reliable accessible name.** The `<label>` wrapped the
   `<select>`, so the computed label text included every `<option>`. Added explicit
   `aria-label`s (`Filter by category`, `Filter by status`, `Sort listings`).
2. **No main landmark and no way past the header.** The page was a `<div>`. Replaced it
   with `<main id="main">` and added a "Skip to content" link as the first focusable item.
3. **Product photos had `alt=""`.** They are meaningful, not decorative; they now use the
   listing title. Category emoji placeholders are `aria-hidden`.
4. **Saved state was visual only.** The save button now exposes `aria-pressed` and its
   text changes between "Save" and "Saved", so screen readers announce the state.
5. **Result-count changes were silent, and focus styles were inconsistent.** The count is
   now an `aria-live="polite"` region, and a global `:focus-visible` rule covers links,
   buttons and custom controls.

## Checked by hand

- Tab through the header, form, filters and every card at desktop width; focus ring is
  visible on links, selects, the save button and Edit/Delete.
- iPhone SE width (375 px): cards stack, toolbar stacks, no horizontal scrollbar.
- Detail page: back link is the first control, seller email is a real `mailto:` link.
- Zoom to 200%: layout reflows without clipping.
