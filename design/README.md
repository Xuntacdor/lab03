# UI exploration – Session 6

Two standalone mockups of the key screen (the marketplace), built before touching the
React app. They are plain HTML/CSS with realistic Vietnamese sample data so they can be
opened and screenshotted without a build step.

| Option | Layout | Screenshot |
|---|---|---|
| A | Hero + search, card grid, photo-first cards, save button on the photo | `design/screenshots/option-a.png` |
| B | Filter sidebar + dense list rows, price and action on the right | `design/screenshots/option-b.png` |

## Design prompt used

> Design the marketplace screen for Campus Cart, a web app for dorm students buying and
> selling second-hand items. Users need to: search, filter by category/status and save
> listings. Data: title, price in VND, category, status, seller name and dorm, short
> description. Style: friendly, mobile-first, one teal accent, lots of white space.
> Vietnamese sample data. Components only, no backend.

## Vote

**Chosen: Option A (card grid).**

- The PRD's main flow is "browse cards, open one, contact the seller". Cards keep the
  photo, price and save action together, which the list rows in B separate.
- A reuses the existing grid, so the main flow and the Lab 4 E2E locators stay stable.
- B's sidebar duplicates the toolbar controls we already have and is harder on a 375 px
  screen.
- From B we kept one idea: the seller line at the bottom of each card (name + dorm/contact).

The generated HTML is **not** copied into the app. Option A is re-implemented with the
existing React components and the real API, and the palette/spacing move into
`client/src/styles/tokens.css`.
