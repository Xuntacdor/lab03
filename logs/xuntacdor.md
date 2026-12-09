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

## 2026-12-09 – Lab 4: test setup and US-09 (listing detail) built test-first

### Test setup (`chore/test-setup`)
- **Goal:** run API, client and E2E tests with one command, on an isolated database, and in CI.
- **Key prompt(s):** "Set up testing following CLAUDE.md: Vitest + Supertest for the server using a separate SQLite test DB, Vitest + Testing Library for the client, Playwright in /e2e starting both dev servers. Show me the plan first."
- **What the agent did:** exported the Express app without `listen`, added `cross-env DATABASE_URL=file:./test.db` with a reset before tests, added client Vitest/jsdom setup, Playwright config with two `webServer` entries, root scripts, and a CI workflow that copies `.env.example`, deploys migrations, lints, tests and runs Playwright.
- **What I checked:** ran `npm test` (13 server + 4 client), `npm run test:e2e`, `npm run lint` and `npm run build`; then confirmed the same steps in `.github/workflows/ci.yml`.
- **What was wrong / what I changed:** the first E2E run timed out on `getByLabel('Category')`. The category and status selects are wrapped in a `<label>`, so Playwright's label text included every `<option>`. I gave both selects explicit `aria-label`s (which also improves screen-reader output) instead of switching to CSS selectors.
- **What I learned:** E2E locators check accessibility too; a locator failure can reveal a real accessibility gap.

### US-09 – Listing detail page and seller contact (test-first)
- **Goal:** open one listing from its title and see the photo, full description, price, status and seller contact.
- **Key prompt(s):** "Write the US-09 acceptance tests first and commit them failing. Cover the API detail endpoint, the email/phone contact links, the empty-photo/contact fallbacks and the unknown id. Do not implement anything yet."
- **What the agent did:** added `sellerName`/`contact` to the model and zod schema, the detail endpoint behaviour, a `ListingDetailPage`, contact links (`mailto:`/`tel:`) and the new E2E flow.
- **What I checked:** confirmed the red commit (`5e8a04b`) failed for the right reasons (5 API failures, client module missing); then after implementation ran `npm test` (20 server + 9 client), `npm run test:e2e` (2 passed), `npm run lint`, `npm run build`; opened a listing with an email, a phone and no contact.
- **What was wrong / what I changed:** the E2E `getByText('Linh')` matched both the seller name and `linh@example.com`, so I made it exact. I also found a weak existing assertion, `expect(created.body.id).toEqual(expect.any(Number))` — it passes for `NaN`, `Infinity` or a negative id — and replaced it with an integer + positive check plus a `toMatchObject` on the persisted fields.
- **What I learned:** a test that only checks a type can hide a broken id; assert the actual contract (positive integer, persisted fields).

## 2026-12-09 – Lab 5: automations and US-10 (saved listings)

### Automations (`chore/automations`)
- **Goal:** stop repeating the test/fix loop and the manual pre-PR review, and give the agent a browser.
- **Key prompt(s):** "Turn our repeated workflows into project-scope automations. Keep the tester from editing tests and keep the reviewer read-only. Write docs/automations.md with safety notes."
- **What the agent did:** added `.claude/commands/test-and-fix.md`, `.claude/agents/code-reviewer.md` (Read/Grep/Glob/Bash only), `.mcp.json` for the official Playwright MCP, and `docs/automations.md`; linked them from `CLAUDE.md`.
- **What I checked:** read every file; confirmed the command names the repo rules (`test.db`, `NULL`, never edit tests or applied migrations); confirmed the reviewer has no edit tool; checked `.mcp.json` points at the official package and `localhost` only.
- **What was wrong / what I changed:** the first draft of the command told the agent to "fix the tests if they are wrong". I removed that and made it stop and explain instead, because that is exactly how a green suite can hide a bug.
- **What I learned:** an automation is only useful if it encodes the team's rules and its limits, not just a prompt.

### US-10 – Saved listings and a Saved filter (built with the automations)
- **Goal:** let a visitor shortlist listings in the browser and filter to that shortlist, with no account.
- **Key prompt(s):** "Run `/test-and-fix` after each step. Then use the code-reviewer subagent on the branch and apply the HIGH findings before I merge."
- **What the agent did:** wrote failing tests first, then added `lib/favorites.ts` (localStorage read/write with validation), a Save/Saved button with `aria-pressed`, the "Saved only" filter and an empty state; cleaning up saved ids when a listing is deleted.
- **What I checked:** red commit `4a7a382` failed on the missing module and the missing Save button; after implementation `npm test` (20 server + 15 client), `npm run test:e2e` (3 passed), `npm run lint`, `npm run build`; manually saved, reloaded, filtered, unsaved, and pasted invalid JSON into localStorage.
- **What was wrong / what I changed:** the first version kept ids of deleted listings, so the Saved counter could be larger than the list. I remove the id inside `handleDelete`. The reviewer-style pass also caught that storage writes should be best-effort and deduplicated, so `writeFavoriteIds` wraps `setItem` in try/catch and stores a `Set`.
- **What I learned:** browser-only state needs the same validation as server input — `JSON.parse` on user-editable storage is untrusted input.

## 2026-12-09 – Lab 6: two UI options, integration, MVP checkpoint

### Part A – Two UI options
- **Goal:** explore two clearly different marketplace layouts before changing React, then pick one against the PRD rather than taste.
- **Key prompt(s):** "Design the marketplace screen for Campus Cart for dorm students. Users need search, filters and save. Show title, VND price, category, status, seller, short description. Friendly, mobile-first, one teal accent, Vietnamese sample data. Two clearly different options."
- **What the agent did:** built `design/option-a.html` (hero + card grid, save on the photo) and `design/option-b.html` (filter sidebar + dense list rows), then screenshotted both with Playwright into `design/screenshots/`.
- **What I checked:** opened both screenshots at desktop and 375 px; compared them with the PRD's main flow (browse cards → open one → contact the seller).
- **What was wrong / what I changed:** Option B's sidebar duplicated the toolbar we already have and pushed the grid off a phone screen. Chose A and kept B's seller line under each title. Recorded the vote in `design/README.md`.
- **What I learned:** "looks cooler" is not a criterion; the option that keeps the PRD flow visible on a phone wins.

### Part B/C – Integration, tokens, responsive and a11y
- **Goal:** apply Option A with the real API, add a small design system, and prove the result works at 375 px and with a keyboard.
- **Key prompt(s):** "Integrate the chosen option into the existing components, replace mock data with the real API, keep state/routing, add `styles/tokens.css` and audit accessibility. Do not change server code."
- **What the agent did:** added `client/src/styles/tokens.css`, a `SiteHeader`, restyled the hero/toolbar/cards/detail page, moved all colours and spacing to tokens, and added `e2e/a11y.spec.ts` (axe WCAG AA + 375 px overflow test).
- **What I checked:** `npm test` (20 server + 15 client), `npm run test:e2e` (5 passed, including the two unchanged Lab 4 flows), `npm run lint`, `npm run build`; viewed desktop and 375 px screenshots; tabbed through the header, form, filters and cards.
- **What was wrong / what I changed:** at 375 px the filter selects inherited `flex-basis: 160px` as a *height* once the toolbar stacked, so each control was ~100 px tall. Set `flex: 0 0 auto` on mobile. The header brand also wrapped onto two lines, so the nav is reduced to the CTA and the brand is `nowrap`. I also removed an old E2E listing left in the dev database so the demo starts clean.
- **What I learned:** a desktop-only flex rule can become a height bug in a column layout; the 375 px screenshot is worth more than a passing test that only checks presence.

## 2026-12-09 – CI failure fix: client tests and `localStorage`

- **Goal:** make `npm test` pass on GitHub Actions after it failed only there (`Cannot read properties of undefined (reading 'clear')` in `favorites.test.ts`).
- **Key prompt(s):** "The client tests pass locally but fail in CI at `localStorage.clear()`. Find the environment difference and fix the cause, not the test."
- **What the agent did:** traced it to Vitest's `populateGlobal`, which only copies a jsdom key onto `globalThis` when that key does not already exist. GitHub's `lts/*` runner is now Node 24, where Node defines its own `localStorage` global as `undefined` unless `--localstorage-file` is passed, so jsdom's version was skipped. Added an in-memory `Storage` implementation in `client/src/test/setup.ts`, gave jsdom a real origin in `vitest.config.ts`, hardened `readFavoriteIds`/`writeFavoriteIds` against a missing or throwing storage, and pinned CI to Node 22 for reproducibility.
- **What I checked:** emulated the runner by pre-defining `localStorage` as `undefined` via `NODE_OPTIONS=--import` — the suite failed before the change and passed after (17/17). Then ran `npm test` (20 server + 17 client), `npm run lint`, `npm run build`, `npm run test:e2e` (5 passed).
- **What was wrong / what I changed:** my first fix set only the jsdom URL. That is not enough on Node 24 because the built-in global shadows jsdom's, so I added the explicit storage in the setup file. I also added two tests for "storage missing" and "storage that throws" instead of deleting the failing lines, and left every existing assertion intact.
- **What I learned:** a green local run is not proof; the CI runner's Node version is part of the test environment. When a browser global is missing, fix the environment *and* make the production module tolerate the absence.

## 2026-12-09 – Lab 7: secure AI code (scan, triage, fix)

- **Goal:** find real vulnerabilities in our own AI-generated code, fix at least three at the root cause, and stop regressions with CI + CLAUDE.md.
- **Key prompt(s):** "Do a security review of this repository: injection, broken access control, auth/password storage, XSS, secrets in history, CORS, input validation, verbose errors. Give file:line, severity, exploit and fix. Do not change code yet." Then per finding: "Fix the root cause with the smallest change; add a test that would have caught it; explain why it works."
- **What the agent did:** ran Semgrep (2 findings: mutable GitHub Actions tags) and `npm audit` (11, mostly dev-only), then the AI review surfaced CORS, security headers, unbounded input and error handling. I implemented: a `CORS_ORIGINS` allowlist, `helmet`, a 100 kB body cap with correct 413/400 mapping, a 100-char search cap, and pinned Actions to commit SHAs; added `server/tests/security.test.ts` and a CI `security` job.
- **What I checked:** verified every AI finding by hand (rejected "SQL injection in Prisma contains" as a false positive), re-ran Semgrep (**2 → 0**), `npm test` (25 → 26 after the health test), `npm run lint`, `npm run build`; confirmed the CI security job passed on `main`.
- **What was wrong / what I changed:** the lab's `npm audit --audit-level=high` would fail on dev-only toolchain findings and on `zod` (high, but only fixed by a breaking v4 upgrade). I kept zod as a documented, mitigated risk (we cap every input) and made the audit step non-blocking with a written triage table.
- **What I learned:** scanners catch the easy supply-chain stuff; the model is good at enumerating config interactions but must be verified — the ownership "finding" was really the PRD's documented v1 limitation.

## 2026-12-09 – Lab 8: code review vs AI, and a 5-bug hunt

- **Goal:** compare human and AI review on a real PR with data, and practise systematic debugging.
- **Key prompt(s):** the lab review prompt on the Session-7 PR (`git diff` + story + "only report issues you are confident about"), then for the bug hunt: "Write a failing test that reproduces this. Do not fix anything yet." followed by "Here is my hypothesis: … check it by reading the code."
- **What the agent did:** produced 8 AI review comments (6 valid, 2 false positives) versus 7 human comments (all valid); and on the instructor's bug-hunt app it reproduced all 5 seeded bugs with failing tests first, then fixed each at the root cause.
- **What I checked:** judged every AI comment valid/invalid and severity; on the bug hunt I ran `npm test` before (3 pass, bugs hidden) and after (8/8).
- **What was wrong / what I changed:** the agent's first guess on the tag-leak bug was "`reset()` doesn't clear tags"; the real cause was `Object.assign(DEFAULT_TASK, …)` sharing one mutable `tags` array. I rejected the first fix and built a fresh object per task.
- **What I learned:** AI is strong on edge cases and weak on framework-specific claims; a review comment without a reproduction is a hypothesis, not a finding.

## 2026-12-09 – Lab 9: ship it (Supabase + Render + Vercel)

- **Goal:** deploy the real product on free tiers with a managed Postgres, a readiness check and JSON logs, then survive an incident drill.
- **Key prompt(s):** "Switch Prisma to PostgreSQL using DATABASE_URL, keep an isolated test DB, create a migration, add `/health`, pino request logs and fail-fast config." Then, for the drill: "Here are the logs and `/health` output; list the 3 most likely root causes ranked, with evidence and next checks."
- **What the agent did:** switched the datasource to PostgreSQL and replaced the SQLite migrations with a Postgres baseline; added `GET /health` (`SELECT 1`), `pino-http` JSON access logs with request ids, `{ error, requestId }` on 500s, a `docker compose` Postgres for local dev/tests, and Render + Vercel config. Supabase is `ap-southeast-1`, so the API runs in Render Singapore.
- **What I checked:** applied the migration to Supabase (`listing count: 0`), ran `npm test` on an isolated `test` schema (26 server + 17 client), `npm run lint`, `npm run build`; verified `/health` → `{"status":"ok","db":"ok"}`, CORS for the Vercel origin, and a Playwright smoke test of the **production** URL (3 cards, detail page, direct reload, no console errors).
- **What was wrong / what I changed:** Render didn't pick up the CORS env change until a redeploy, so live traffic was missing the `Access-Control-Allow-Origin` header. I triggered a deploy and re-verified. In the incident drill the process stayed alive while the DB was unreachable — liveness 200 vs readiness 503 made the cause obvious in seconds.
- **What I learned:** splitting liveness and readiness, and returning a request id to the client, turns a scary 500 storm into a five-minute diagnosis.

## 2026-12-09 – Lab 10: runbooks, incident drill, demo day and release

- **Goal:** make the deployed product operable and demoable: a runbook, an incident drill with a written postmortem, a final report, and a tagged release.
- **Key prompt(s):** "Write a runbook a new teammate could follow to deploy, roll back and handle a DB outage." Then: "Given this local outage (`/health` 503, API 500 + requestId, Prisma init error), write a blameless postmortem with timeline, root cause and prevention."
- **What the agent did:** wrote `docs/runbook.md` (deploy, env vars, health, CORS, rollback, common failures); ran a real local drill by stopping Postgres (readiness 503, `/api/listings` 500 with a request id, `PrismaClientInitializationError`), recovered, and wrote `docs/postmortem-drill.md`; produced `docs/final-report.md`, an 8-slide `docs/demo-day.pptx`/`.pdf`, production screenshots, and tagged `v1.0`.
- **What I checked:** `/health` 503 while down and 200 after restart; logs contained the same request id returned to the client; production smoke test + CORS re-verified after each deploy; `npm test` (43), `npm run lint`, `npm run build`.
- **What was wrong / what I changed:** a fresh `npm audit` surfaced a new **runtime** high (`zod <4.6.6`) *after* the `v1.0` tag, so the earlier "deferred" decision no longer held. I upgraded zod 3.25 → **4.6.7**, migrated the schema error options to the v4 API (`errorMap` → `error`, `required_error`/`invalid_type_error` → `error`), kept every message and test green (43/43), redeployed Render, and tagged `v1.0.1`.
- **What I learned:** a release is not done at "it deploys" — the runbook and the liveness/readiness split are what make it operable. Advisories also change after you ship, so `npm audit` is a recurring control, not a one-time gate.

## Final reflection

The biggest change for me was moving from "ask for code" to "own the verification". Early on I trusted the agent's diffs; by Lab 7–9 I was reading every changed line, reproducing with a failing test first, and treating the model's output as a hypothesis. The workflow that worked best was: a tight `CLAUDE.md` + a plan + test-first + a read-only reviewer + CI as the referee. The model is excellent at breadth (edge cases, config interactions, boilerplate) and weak at intent and framework-specific claims, so the human's job is scope, judgement and evidence. I would keep the automations and the security/health checks, and I would add accounts + ownership (the one real access-control gap we deliberately left out of v1) as the next step.




