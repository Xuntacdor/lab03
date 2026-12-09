# Final Report – Campus Cart (≤ 6 pages)

**Team:** Campus Cart · **Course:** ORT101 AI – Course 4 (Sessions 2–10)
**Live app:** https://campus-cart-sand.vercel.app · **API:** https://campus-cart-api.onrender.com

## 1. Problem & users

Dorm students buy and sell second-hand items (textbooks, lamps, fans, furniture) in
scattered group chats, where listings get buried and price/availability is unclear.
The pain is *finding* an item and *knowing it is still available* before contacting the
seller. Evidence came from the team's own dorm experience and a problem statement
(`docs/problem-statement.md`); the accepted v1 scope is a single searchable board with
no accounts (`docs/PRD.md` §7).

## 2. Solution

One page where anyone can post an item (title, description, VND price, category,
optional photo URL and seller contact), browse/search/filter/sort listings, open a
detail page, edit or delete, and shortlist items ("Save") in the browser.

Main features (all Must stories from the PRD are done):
- US-01 post, US-02 browse, US-03 search/filter, US-04 edit, US-05 delete.
- US-06 photo by URL, US-08 status filter + sort, US-09 detail page + `mailto:`/`tel:`
  contact, US-10 saved listings with a "Saved only" filter.
- Accessibility & responsive: WCAG AA axe scan and a 375 px layout check
  (`docs/a11y-audit.md`).

Screens: home board (hero, toolbar, create/edit form, card grid), listing detail page.
Screenshots: `design/screenshots/`.

## 3. Architecture

```
Browser ──► Vercel (React 18 + Vite static build)  ──► Render (Express + TypeScript)
   VITE_API_URL baked at build                          pino JSON logs, /health
                                                          │ DATABASE_URL (Session pooler)
                                                          ▼
                                                   Supabase PostgreSQL (ap-southeast-1)
```

Key decisions:
- **Monorepo** with npm workspaces (`client`, `server`); one `CLAUDE.md` as the agent's
  source of truth.
- **Validation on the server** with zod; the client is a thin renderer and all `fetch`
  calls live in `client/src/api.ts`.
- **Server-side** search/filter/sort so behaviour is testable with Supertest and scales.
- **PostgreSQL** (Supabase) in production, a local docker Postgres for dev, and an
  isolated Postgres `test` schema for tests — the same engine everywhere.
- **Operations:** `GET /health` readiness (DB query) vs `GET /api/health` liveness,
  structured request logs with request ids, fail-fast env validation.

## 4. AI-native workflow

- **CLAUDE.md** holds stack, commands, API contract, conventions, security rules and
  workflow rules ("plan first for >1 file", "tests first", "never edit applied
  migrations", "never commit secrets").
- **Plan mode** for every multi-file change; the agent proposes, we approve, then build.
- **Automations:** `/test-and-fix` command (runs tests, fixes source only, never tests),
  a read-only `code-reviewer` subagent, and Playwright MCP for browser driving
  (`docs/automations.md`).
- **Test-first** (red → green) for features; the agent writes failing acceptance tests,
  we confirm they fail for the right reason, then implement.
- **What went wrong and how we caught it:** in the bug hunt the agent's first fix for a
  shared-object bug was wrong (it edited `reset()` instead of removing the shared
  default) — a failing regression test caught it. In security review the agent flagged
  "SQL injection" in a Prisma `contains` filter — a false positive we rejected after
  checking Prisma's parameterisation.

## 5. Quality

- **Tests:** 26 server API tests (Vitest + Supertest), 17 client component tests
  (Testing Library, including a Node 24 `localStorage` fix), and Playwright E2E for the
  main flows plus a WCAG AA + 375 px accessibility spec. `npm test`, `npm run lint` and
  `npm run build` are green.
- **CI:** GitHub Actions runs lint, tests (with a Postgres service), Playwright, a
  Semgrep SAST job (fails on findings) and `npm audit`.
- **Security (Session 7):** Semgrep 2 → **0** findings; 5 real fixes (CORS allowlist,
  helmet headers, 100 kB body cap with correct 413/400, search-length cap, pinned GitHub
  Actions). `npm audit` triaged; runtime `zod` advisory documented and mitigated by input
  caps. Full triage: `docs/security-report.md`.
- **Code review (Session 8):** human vs AI review comparison on a real PR, with 12
  comments judged for validity and severity, plus 5 heuristics for trusting AI review
  (`docs/review-comparison.md`). Bug hunt: 5/5 seeded bugs found and fixed
  (`docs/bug-hunt.md`).

## 6. Deployment & operations

- **Frontend:** Vercel — https://campus-cart-sand.vercel.app (SPA rewrite; `VITE_API_URL`
  set at build).
- **Backend:** Render, Singapore — https://campus-cart-api.onrender.com, health check
  `/health`, one JSON log line per request.
- **Database:** Supabase PostgreSQL; migrations applied with `prisma migrate deploy`.
- Verified in production with a Playwright smoke test (3 cards, detail page, direct
  reload, zero console errors) and CORS for the Vercel origin.
- **Incident drill:** simulated an unreachable database. Readiness went 503 while
  liveness stayed 200 and logs showed `PrismaClientInitializationError`; restarting with
  the correct `DATABASE_URL` recovered it. Blameless postmortem + action items:
  `docs/postmortem-drill.md`. Runbook: `docs/runbook.md`.

## 7. Team contribution

| Member | Main role(s) | Main features / PRs |
|--------|--------------|---------------------|
| Xuntacdor | Product owner, QA/test lead, security & ops | PRD, US-06/US-08/US-09/US-10, test setup, CI, Session 7 security, Session 9 deploy |
| Teammate B | Backend lead (Sessions 3–5) → Frontend lead (from S6) | API, Prisma, validation; UI integration |
| Teammate C | Frontend lead (Sessions 3–5) → Backend lead (from S6) | Design tokens, a11y; backend follow-ups |
| Teammate D | DevOps / release | Branches, migrations, deployment support |

*(Replace the placeholder names with full names before submitting; Git history on
`Xuntacdor/lab03` has the commit/PR evidence.)*

## 8. Lessons learned & next steps

- The engineer's job shifts from writing code to **specifying intent, verifying evidence
  and owning the system**. Test-first and a read-only reviewer kept the agent honest.
- Splitting liveness/readiness and returning a request id made production debugging
  dramatically faster.
- **Next:** add accounts + server-side ownership checks (the one real access-control gap
  we deliberately scoped out of v1), image uploads with a free storage tier, and a
  shortlist that syncs across devices. This is a strong EXE101 candidate.
