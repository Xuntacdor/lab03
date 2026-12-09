# Automations

Three project-scoped automations are committed so every teammate gets the same setup.
They replace work we repeated in Sessions 3 and 4.

## 1. `/test-and-fix` – slash command

**File:** `.claude/commands/test-and-fix.md`

**Goal:** replace the loop "run the tests, read the failures, fix the source, run them
again" that we did after every change. The command also runs lint and build once the
suite is green.

**Design**

| | |
|---|---|
| Type | Slash command |
| Input | Optional test file or pattern (`$ARGUMENTS`) |
| Output | Failure table, changed files, remaining problems |
| Allowed actions | Read and edit source files, run npm scripts |
| Hard limit | Must not edit `server/tests/`, `e2e/` or `client/src/**/*.test.tsx`; stop and explain if a test looks wrong |

It knows two repo rules: tests always use `test.db`, and an empty optional field is
stored as `NULL`, not `''`.

**How to run it**

```text
/test-and-fix
/test-and-fix server/tests/detail.test.ts
```

**Before vs. after**

- Before: 10–15 minutes per cycle of copy-pasting failures and re-running commands.
- After: one command; the first failure report is usually ready in under a minute. The
  quality is better because the command forbids weakening the tests, which happened twice
  by hand in Session 3.

**Safety**

The prompt explicitly forbids editing test files and tells the agent to stop instead of
"fixing" a test. It also forbids touching `.env` and editing applied Prisma migrations,
so a bad run cannot corrupt the schema history or leak secrets.

## 2. `code-reviewer` – subagent

**File:** `.claude/agents/code-reviewer.md`

**Goal:** replace the manual "read the diff against the PRD and CLAUDE.md" pass we did
before opening a PR, and catch weak tests and a11y gaps earlier.

**Design**

| | |
|---|---|
| Type | Subagent |
| Tools | `Read`, `Grep`, `Glob`, `Bash` (read-only + git/tests) |
| Input | The current branch (`git diff main...HEAD`) |
| Output | Findings as `[HIGH/MED/LOW] path:line – problem – suggested fix`, then `Ready for PR: yes/no` |

**How to run it**

```text
Use the code-reviewer subagent on my branch.
```

**Before vs. after**

- Before: 15–20 minutes of manual diff reading, and we still missed the
  `expect.any(Number)` assertion and a locator that matched two elements.
- After: 2–3 minutes to get a prioritised list; the human still decides what to fix.

**Safety**

The subagent has **no edit or write tool**, so it cannot change code or tests while
reviewing. `Bash` is used for `git diff`, `git status` and read-only test runs. It cannot
commit, push or open a PR.

## 3. Playwright MCP – external tools

**File:** `.mcp.json`

**Goal:** let the agent drive a real browser so it can check the main flow and take a
screenshot instead of asking us to describe what the UI looks like.

**Design**

| | |
|---|---|
| Type | MCP server (official `@playwright/mcp`) |
| Command | `npx @playwright/mcp@latest` |
| Input | A URL and a task in natural language ("open the app, create a listing, screenshot it") |
| Output | Browser actions, page snapshots, screenshots |

**How to run it**

Restart Claude Code, check `/mcp`, then ask:

```text
Start the dev server, open http://localhost:5173 with the Playwright tools,
create a listing through the UI, and tell me whether it appears. Screenshot the result.
```

**Before vs. after**

- Before: we manually clicked through the app after each UI change.
- After: the agent verifies the flow and returns a screenshot in one prompt. Manual
  checks are still done for visual quality.

**Safety**

The server runs locally and is started with `npx` from the official Playwright package.
It can read the pages it opens, so we only point it at `localhost`, never at pages with
real accounts or secrets. It is not given any production credentials.

## What we did not automate

We did **not** give the reviewer or the browser agent permission to merge or push. Every
change still goes through a human review and the CI check, because the agent has shown it
can make a weak test pass.
