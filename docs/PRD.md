# PRD – Campus Cart (v1)

> Product Requirements Document written for **humans and coding agents**. Keep it short, specific and testable.
> Commit it as `docs/PRD.md` and update it whenever scope changes.

## 1. Goal

Campus Cart gives dorm students one searchable place to buy and sell second-hand items,
so listings stop getting buried in group chats and buyers can see price and availability
at a glance.

## 2. Users & roles

| Role | Description | What they can do |
|------|-------------|------------------|
| Visitor | anyone with the link, no account needed | browse, search and filter listings |
| Poster | anyone using the app (v1 has no accounts) | create, edit and delete listings; change status |

> Accounts and ownership checks are out of scope for v1 (see §7). Every visitor can edit
> any listing; this is acceptable for the course demo only.

## 3. User stories & acceptance criteria

MoSCoW priority: **M**ust / **S**hould / **C**ould / **W**on't (this course).

### US-01 (Must) – Post a listing

**As a** poster, **I want** to publish an item with a title, description, price and category,
**so that** other students can find it.

Acceptance criteria (Given / When / Then):
- **Given** I am on the home page, **when** I submit a title, price, category and optional description that are valid, **then** the listing appears at the top of the list and is still there after I reload the page.
- **Given** the title is empty or only spaces, **when** I submit the form, **then** I see "Title is required" and no listing is created.
- **Given** the price is negative or not a whole number, **when** I submit the form, **then** I see a price error and no listing is created.

### US-02 (Must) – Browse the marketplace

**As a** visitor, **I want** to see all current listings with price, category and status,
**so that** I can decide what is worth buying.

Acceptance criteria:
- **Given** listings exist, **when** I open the app, **then** I see each listing's title, price in VND, category and status, newest first.
- **Given** there are no listings, **when** I open the app, **then** I see an empty-state message instead of a blank page.
- **Given** 50 listings exist, **when** I load the page on localhost, **then** the list renders in under 1 second.

### US-03 (Must) – Search and filter listings

**As a** visitor, **I want** to search by keyword and filter by category,
**so that** I can find a specific item without scrolling through everything.

Acceptance criteria:
- **Given** 10 listings, **when** I type "chair" in the search box, **then** only listings whose title or description contains "chair" are shown.
- **Given** the category filter is set to "books", **when** the list renders, **then** only listings in the books category are shown.
- **Given** a search and a category filter are both active, **when** I clear the search, **then** all listings in the chosen category are shown again.

### US-04 (Must) – Edit a listing

**As a** poster, **I want** to change the title, description, price, category or status of a listing,
**so that** the listing stays accurate when the item or price changes.

Acceptance criteria:
- **Given** a listing exists, **when** I click Edit, change the price and save, **then** the card shows the new price and the value is still correct after a reload.
- **Given** I am editing a listing, **when** I clear the title and save, **then** I see "Title is required" and the previous title is unchanged in the database.
- **Given** I change the status to "sold", **when** I save, **then** the card shows the sold status.

### US-05 (Must) – Delete a listing

**As a** poster, **I want** to delete a listing that is no longer relevant,
**so that** buyers do not waste time on items that are gone.

Acceptance criteria:
- **Given** a listing exists, **when** I click Delete and confirm, **then** the listing disappears from the list and `GET /api/listings/:id` returns 404.
- **Given** the confirmation dialog is open, **when** I cancel it, **then** the listing is still in the list and unchanged.

### US-06 (Must) – Add a photo by URL

**As a** poster, **I want** to attach a photo link to my listing, **so that** buyers can judge the item's condition before contacting me.

Acceptance criteria (Given / When / Then):
- **Given** I paste a valid `http://` or `https://` image URL, **when** I save the listing, **then** the card shows the photo and the URL is still there after a reload.
- **Given** I paste text that is not an `http(s)` URL, **when** I submit the form, **then** I see "Image URL must start with http:// or https://" and the listing is not saved.
- **Given** I leave the image URL empty, **when** I save, **then** the listing is saved without a photo and the card renders normally.
- **Given** a saved URL no longer loads, **when** the card renders, **then** the broken image is hidden and the listing text still shows.

### US-07 (Could) – Reserve messaging

**As a** buyer, **I want** to contact the seller about a reserved item. Deferred.

### US-08 (Must) – Filter by status and sort listings

**As a** visitor, **I want** to hide sold items and sort by price or recency,
**so that** I can find a good deal quickly instead of scanning everything.

Acceptance criteria (Given / When / Then):
- **Given** listings in every status, **when** I choose "Available" in the status filter, **then** only available listings are shown.
- **Given** listings at different prices, **when** I choose "Price: low to high", **then** the cheapest listing is first and ties are newest first.
- **Given** the "Newest first" sort, **when** the list loads, **then** the most recently created listing is first.
- **Given** search, category, status and sort are set together, **when** the list renders, **then** all four are applied and the count matches the visible cards.
- **Given** no listing matches the current filters, **then** I see the empty-state message instead of a blank list.

### US-09 (Must) – View a listing's full details and seller contact

**As a** visitor, **I want** to open one listing and see its photo, full description and how to contact the seller,
**so that** I can decide whether to buy it without asking for details first.

Acceptance criteria (Given / When / Then):
- **Given** a listing in the grid, **when** I select its title, **then** I land on `/listings/:id` and see its photo, full description, price, category and status.
- **Given** a listing with a seller name and an email contact, **when** I open it, **then** I see the seller name and an email link using `mailto:`.
- **Given** a listing with a phone contact, **when** I open it, **then** the phone number is a `tel:` link.
- **Given** a listing without a photo or contact details, **when** I open it, **then** the page still renders with "No photo" and "Contact not provided" instead of breaking.
- **Given** an id that does not exist, **when** I open it, **then** I see "Listing not found" and a link back to the marketplace.

API behaviour:
- `GET /api/listings/:id` returns the full listing, `404` for an unknown id and `400` for a non-numeric id.
- `sellerName` (80 chars) and `contact` (120 chars, email or phone) are optional; an empty field is stored as `NULL`.

### US-10 (Must) – Save listings for later

**As a** visitor, **I want** to mark listings I like and filter to only those,
**so that** I can compare a shortlist and come back to it without searching again.

Acceptance criteria (Given / When / Then):
- **Given** any listing card, **when** I press "Save", **then** the button changes to "Saved" and the choice survives a page reload in the same browser.
- **Given** one or more saved listings, **when** I turn on "Saved only", **then** only saved listings are shown and the counter matches what is visible.
- **Given** "Saved only" is on, **when** I press "Saved" on one of the cards, **then** that listing disappears from the list.
- **Given** no saved listings, **when** I turn on "Saved only", **then** I see "No saved listings yet." instead of a blank grid.
- **Given** the browser storage contains invalid data, **when** the app loads, **then** it starts with no saved listings and does not crash.

Saved ids live in `localStorage` under `campus-cart:favorites`; there is no account or
server sync in this increment.

## 4. Data model (first version)

| Entity | Key fields | Relations |
|--------|-----------|-----------|
| Listing | id, title, description, price (VND, integer), category, status, imageUrl (optional external URL), sellerName (optional), contact (optional email or phone), createdAt, updatedAt | none in v1 |
| User (future) | id, email, passwordHash, name, createdAt | 1–n Listing |

`category` is one of: books, electronics, furniture, clothing, other.
`status` is one of: available, reserved, sold (default available).

## 5. Main screens / flow

1. **Home** – header, search box, category and status filters, sort control, "Saved only" filter, create/edit form, listing grid.
2. **Detail** – open one listing from its title: photo, full description, price, category, status, seller name and contact link.
2. **Create** – fill the left-hand form, submit, the new card appears at the top.
3. **Edit** – click Edit on a card, the form is prefilled, save or cancel.
4. **Delete** – click Delete, confirm in the browser dialog, the card disappears.

A paper sketch is acceptable for the demo; the layout must stack on a 375 px screen.

## 6. Non-functional requirements (keep them measurable)

- The listing page renders 50 listings in under 1 second on localhost.
- Every request body is validated on the server with zod; invalid input returns HTTP 400 and `{ "error": "<message>" }`.
- The UI works at 375 px wide without horizontal scrolling.
- No secret is committed; `.env` is gitignored and `.env.example` is the template.
- The README setup steps work on a teammate's machine without extra explanation.

## 7. Out of scope

- Accounts, login, passwords and ownership checks (anyone can edit any listing in v1).
- Payments, shipping, chat or messaging.
- Uploading files or hosting images ourselves; a listing may link to an external image URL (US-06).
- Admin moderation, reporting, ratings.
- Email or push notifications.
- Native mobile apps and internationalisation.

## 8. Constraints

- Stack fixed by the lab: React + Vite + TypeScript, Node.js + Express + TypeScript, Prisma with SQLite, zod, npm workspaces.
- Seven weeks of part-time team work; free tiers only; no paid APIs or services.
- Deployment in Session 9 must use free-tier hosting (Render + Vercel + Postgres).

## 9. Open questions

- Do we add accounts before Demo Day, and if so, which auth approach fits the free tier?
- Is one photo per listing feasible with a free storage tier?
- Are the five categories enough for real dorm items?
