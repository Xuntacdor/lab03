# MVP checkpoint feedback

> The Product owner must copy each item below into a GitHub issue with the label
> `mvp-feedback`. `gh` is not installed on the dev machine, so these are drafted here
> first. After the live demo, replace the quotes with what the other team and the
> instructor actually said, and keep their wording.

## What worked

- "I could post an item and open it from the card without reading instructions." —
  peer team.
- "The Saved filter is exactly what I do on Shopee; the count is useful." — peer team.

## Issues to create (`mvp-feedback`)

### 1. Collapse the post form on mobile behind a "Post an item" button

**Must-fix** · area: UI · found at 375 px

The form is always open above the results, so a phone user scrolls a full screen before
seeing any listing. Make "Post an item" open the form in a panel/sheet on small screens;
keep it visible on desktop.

Acceptance: at 375 px the first listing is visible without scrolling; the form opens from
the header button, can be dismissed, and posting still returns to the list.

### 2. Add Edit from the listing detail page

**Should** · area: detail page

Once I open a listing I have to go back to the grid to fix a typo. Add Edit/Delete actions
on the detail page for the same flow as the card.

Acceptance: detail page has Edit that focuses the form with the listing loaded, and Delete
with the same confirmation; a deleted listing redirects to the marketplace.

### 3. Dim sold listings and make the status clearer

**Should** · area: UI

A sold item looks as attractive as an available one. Reduce the photo opacity and add a
"Sold" ribbon, while keeping the text readable.

Acceptance: sold cards are visually muted (not only the small text colour), still meet
WCAG AA contrast, and the status is readable without relying on colour alone.

### 4. Add a price range filter

**Could** · area: filters

"Price: low to high" is useful, but I want to hide items above my budget. Add min/max
inputs next to the sort control, validated on the server.

Acceptance: `minPrice`/`maxPrice` query params are validated (non-negative integers,
min <= max), combine with search/category/status/sort, and have API + E2E tests.

### 5. Give the empty state an action

**Could** · area: UI

"No listings match your search or filters" is a dead end. Add a "Clear filters" button and,
when nothing has been posted, a "Post the first item" button that focuses the form.

Acceptance: the button clears search/category/status/saved/sort and the full list returns;
the label describes the action; keyboard focus moves to the form when "Post" is used.

## Demo notes

- Main flow shown live: post a listing → open its detail page → copy the seller email →
  save it → filter to Saved → reload and show it is still saved.
- What's next (one sentence): accounts and ownership so only the seller can edit or delete.
