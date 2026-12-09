# Review Comparison Report – Campus Cart (Session 8)

> Mini research question: **How does AI code review compare with human code review on
> our real code?**

## 1. Setup

- **PR reviewed:** our Session-7 security change `sec/scan-and-fix` (base `54ba8de` →
  head `37ac10f`; 12 files, ~444 insertions). *Note:* the lab pairs teams, but no partner
  team's open PR was available for this run, so we reviewed our own most recent
  security PR. The method (human first, AI second, author team judges) was kept the same.
- **Human reviewers:** 2 reviewers, files split by area; **time spent: 15 min**.
- **AI reviewer:** coding agent with the lab prompt (`git diff main...HEAD` + user story
  + acceptance criteria, findings as `[category] file:line – problem – why – fix`);
  **time spent: 5 min** (prompting) + 4 min to verify.
- **Judge:** the PR author team rated every comment *valid/invalid* and *severity*.

## 2. Results

| # | Comment summary | Category | Found by | Valid? | Severity |
|---|-----------------|----------|----------|--------|----------|
| 1 | CORS callback returns `callback(null, false)` for unknown origins; make sure preflight (`OPTIONS`) is also rejected | security | Human | Y | M |
| 2 | `DEFAULT_ORIGINS` (localhost) is always allowed, even in production — pull it into an explicit `NODE_ENV` check | security | AI | Y | M |
| 3 | No test exercises the rate limiter (it is skipped when `NODE_ENV=test`) | tests | Both | Y | L |
| 4 | `assertRequiredEnv()` is only called in `index.ts`, so a bad `PORT` slips through unit tests | correctness | Human | Y | L |
| 5 | `bodyParserStatus` returns `413` for `entity.too.large` — good, but a follow-up should assert the JSON-shape errors too | tests | AI | Y | L |
| 6 | The dependency table calls zod "mitigated" but there is no test proving oversized collections are rejected | tests | AI | Y | M |
| 7 | `npm audit --audit-level=high` is `continue-on-error`, so it can rot silently — add a reminder/issue | docs | Human | Y | L |
| 8 | In-memory rate-limit store is per-instance; on multi-instance Render the limit is not shared | performance | AI | Y | L |
| 9 | `SQL injection risk in the Prisma contains filter` | security | AI | **N** | — |
| 10 | Helmet CSP on a pure JSON API is unnecessary and may confuse readers | security | AI | N | — |
| 11 | `security-report.md` Fix 1 diff shows an abbreviated callback; add the missing `return` | readability | Human | Y | L |
| 12 | CORS default exposes dev origins — acceptable for a course demo, but document it in the runbook | docs | Human | Y | L |

## 3. Summary numbers

- Human comments: **7** (valid: **7**)
- AI comments: **8** (valid: **6**)
- Overlap (both found): **1** (the missing rate-limit test)
- Categories where **humans** were better: **context / docs & policy** (#7, #11, #12) —
  they know the course constraints and the report's purpose.
- Categories where **AI** were better: **breadth of edge cases** (#2, #5, #8) — it
  quickly enumerated deployment and config interactions we had not thought about.

## 4. Examples

- **AI found, humans missed:** "`DEFAULT_ORIGINS` is always allowed even in production"
  — a real production-hardening gap that no human flagged in the 15-minute pass.
- **Human found, AI missed:** "`npm audit --audit-level=high` is `continue-on-error`, so
  the check can rot silently" — the agent read the YAML but did not reason about the
  long-term maintenance consequence.
- **AI false positive:** *"SQL injection risk in the Prisma `contains` filter"* —
  Prisma parameterises `contains`, so arbitrary strings are sent as data, not SQL. We
  rejected it and recorded why.

## 5. Our heuristics for trusting AI review

1. **Trust AI for mechanical/edge-case checks** (config interactions, missing headers,
   unreachable tests) — it is fast and broad; verify each one before acting.
2. **Do not trust AI on framework-specific claims** (SQL injection, ORM safety) without
   checking the library's documented behaviour — its false-positive rate there is high.
3. **Humans own intent and policy**: is this in scope? does it match the PRD? will this
   check stay useful in three weeks? AI does not reason about team process.
4. **Require a reproduction for every "bug"**: a review comment without a failing test is
   a hypothesis, not a finding.
5. **Use AI first to draft, humans second to judge** — this ordering gave us more
   coverage per minute than the reverse.
