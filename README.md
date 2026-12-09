# Campus Cart

A small marketplace where dorm students buy and sell second-hand items: textbooks,
lamps, fans, furniture. Post a listing with a title, price, category and status; browse,
search and filter everything in one list.

Built for **ORT101 AI – Course 4, Sessions 2–6 (M1 → M2)** with React + Express + Prisma.

## Team roles (rotated after Session 6)

> Replace `Teammate A–D` with the real names before submitting. Every role except
> DevOps rotates so each member owns a different responsibility in the MVP.

| Role | Sessions 3–5 | From Session 6 |
|------|--------------|----------------|
| Product owner (PRD, backlog, MVP feedback) | Xuntacdor | Teammate A |
| QA / test lead (test-first, CI, E2E) | Teammate A | Xuntacdor |
| Frontend lead (UI, design tokens, a11y) | Teammate B | Teammate C |
| Backend lead (API, Prisma, validation) | Teammate C | Teammate B |
| DevOps / release (branches, migrations, deploy) | Teammate D | Teammate D |

## Design system

- UI exploration and the chosen option: `design/README.md` (screenshots in `design/screenshots/`).
- Colours, spacing, radii and type scale live in `client/src/styles/tokens.css`.
  Do not add raw hex values to components.
- Accessibility and responsive results: `docs/a11y-audit.md`.

## Stack

| Layer | Choice |
|-------|--------|
| Frontend | React 18 + Vite + TypeScript (`client/`) |
| Backend | Node.js + Express + TypeScript (`server/`) |
| Database | Prisma ORM + SQLite (`server/prisma/`) |
| Validation | zod |
| Tests | Vitest + Supertest + Testing Library + Playwright |
| Repo | npm workspaces (`client`, `server`) |

## Prerequisites

- Node.js **20 or newer** (tested on 22)
- npm 10 or newer
- Git

## Setup

From the repository root:

```bash
npm install
```

Create the local environment file (never commit it):

```bash
# Windows (PowerShell or cmd)
copy .env.example server\.env

# macOS / Linux
cp .env.example server/.env
```

Create the SQLite database and apply the committed migration:

```bash
npm run db:deploy
```

Start the client and the API together:

```bash
npm run dev
```

- Client: <http://localhost:5173>
- API health check: <http://localhost:3000/api/health>
- API listings: <http://localhost:3000/api/listings>

The Vite dev server proxies `/api/*` to the Express server, so the browser needs no
extra configuration.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start API (3000) and client (5173) together |
| `npm run dev:server` | Start only the API with hot reload |
| `npm run dev:client` | Start only the Vite client |
| `npm test` | Server API tests (isolated `test.db`) + client component tests |
| `npm run test:e2e` | Playwright E2E; starts API and client automatically |
| `npm run test:e2e:ui` | Playwright UI mode |
| `npm run lint` | ESLint for both workspaces |
| `npm run build` | Type-check and build server + client |
| `npm run db:deploy` | Apply migrations to `server/prisma/dev.db` |
| `npm run db:studio` | Open Prisma Studio |

## Project structure

```
.
├── client/                  React app
│   └── src/
│       ├── pages/           MarketplacePage
│       ├── components/      ListingForm, ListingCard
│       ├── api.ts           fetch wrapper for /api
│       └── types.ts
├── e2e/                     Playwright tests
├── server/                  Express API
│   ├── prisma/              schema + migrations
│   ├── src/
│   │   ├── routes/          listings router
│   │   ├── schemas/         zod validation
│   │   └── lib/             Prisma client, async handler
│   └── tests/               Vitest + Supertest
├── docs/                    problem statement, PRD
├── CLAUDE.md                agent context file
└── .env.example             template for server/.env
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | health check |
| GET | `/api/listings?q=&category=&status=&sort=` | list listings; `sort` is `newest` (default), `price-asc` or `price-desc` |
| GET | `/api/listings/:id` | one listing |
| POST | `/api/listings` | create a listing |
| PUT | `/api/listings/:id` | update some or all fields |
| DELETE | `/api/listings/:id` | delete a listing (204) |

Errors are always JSON: `{ "error": "Title is required" }`.

Example:

```bash
curl -X POST http://localhost:3000/api/listings \
  -H "Content-Type: application/json" \
  -d '{"title":"Desk lamp","price":50000,"category":"furniture"}'
```

## Database changes

Edit `server/prisma/schema.prisma`, then from `server/`:

```bash
cd server
npx prisma migrate dev --name add-something
```

Commit the new folder under `server/prisma/migrations/` so teammates can run
`npm run db:deploy`.

To reset local data, delete `server/prisma/dev.db` and run `npm run db:deploy` again.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Environment variable not found: DATABASE_URL` | Copy `.env.example` to `server/.env` |
| `Port 3000 already in use` | Stop the other process, or set `PORT` in `server/.env` |
| `Port 5173 already in use` | Vite offers the next port; use the URL it prints |
| Prisma client errors after a schema change | `cd server && npx prisma generate` |
| Tests fail because a table is missing | Run `npm run db:deploy` first; `npm test` resets `test.db` itself |
| Client tests fail with `Cannot read properties of undefined (reading 'clear')` | Node 24+ defines an empty `localStorage` global that hides jsdom's; `client/src/test/setup.ts` installs an in-memory one — do not remove it |
| Friend cannot run the app | Follow this README word for word and fix the step that fails |

## Notes for the team

- `server/.env` is gitignored; only `.env.example` is committed.
- The API tests run against a throwaway `server/prisma/test.db` that is reset before every
  run, so they never touch `dev.db`. Playwright E2E starts both dev servers automatically.
- Accounts, file uploads and ownership checks are still out of scope (see `docs/PRD.md` §7).
