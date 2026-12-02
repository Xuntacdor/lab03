# AI Engineering Log – Xuntacdor (Campus Cart)

> Individual log. At least one entry per week from Session 3.
> Replace the name above with your full name and edit the entries so they describe
> what **you** actually prompted, checked and changed.

## 2026-12-02 – US-06 (photo by URL) and US-08 (status filter + sort)

### US-06 – Add a photo by URL
- **Goal:** let a poster attach an external image link and show it on the listing card, without building file uploads.
- **Key prompt(s):** "Implement US-06 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, data model changes, how to verify each acceptance criterion. Keep it small."
- **What the agent did:** proposed a plan; added an optional `imageUrl` column with a Prisma migration, zod validation in `server/src/schemas/listing.ts`, an image field in the form, a thumbnail on the card, and 4 API tests.
- **What I checked:** read the diff; ran `npm test` (8 passed), `npm run lint`, `npm run build`; created one listing with a valid URL, one with `javascript:alert(1)`, and one with an empty URL.
- **What was wrong / what I changed:** the first draft accepted any string as a URL, which would allow `javascript:` links. I required `http(s)` **and** a parseable URL, stored an empty field as `NULL`, and hid broken images instead of showing a broken-image icon.
- **What I learned:** validate optional URL fields on the server, and treat an empty form field as "not provided" all the way down to the database.

### US-08 – Filter by status and sort listings
- **Goal:** let a visitor hide sold/reserved items and sort by newest or price, combined with the existing search and category filter.
- **Key prompt(s):** "Implement US-08 from docs/PRD.md. Keep filtering and sorting on the server so it can be tested with Supertest. Return 400 for an unknown status or sort."
- **What the agent did:** added `sort` to `GET /api/listings`, validated `status`/`category`/`sort`, added `price-asc`/`price-desc` ordering with a newest tie-breaker, wired two selects into the toolbar, and added 5 API tests.
- **What I checked:** read every changed line; ran `npm test` (9 passed on this branch, 13 once US-06 is merged), `npm run lint`, `npm run build`; tried every combination of search, category, status and sort in the running app; checked the empty-state text.
- **What was wrong / what I changed:** the first plan sorted in the browser only. I moved the status filter and sort to the API so the database does the work and the behaviour is covered by tests; I also made an invalid sort return a 400 instead of being silently ignored.
- **What I learned:** when a list can grow, filter and sort on the server and keep the client as a thin renderer.
