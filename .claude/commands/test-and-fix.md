---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional test file or pattern]
---

Run `npm test $ARGUMENTS`.

If all tests pass, run `npm run lint` and `npm run build`, then reply with a one-line
summary and stop.

If tests fail:
1. Summarise each failure in one line (test name -> reason).
2. Fix the SOURCE code only. Do NOT edit files under `server/tests/`, `e2e/` or
   `client/src/**/*.test.tsx`.
   If you believe a test is wrong, stop and explain why instead of changing it.
3. Run the tests again. Repeat at most 3 times.

Rules for this repository:
- API tests use the throwaway `server/prisma/test.db`; never point tests at `dev.db`.
- If a failure is a Prisma error about a missing column, add a new migration with
  `npx prisma migrate dev --name <description>` from `server/`; never edit an applied migration.
- Keep optional empty form fields stored as `NULL`, not `''`.

Finish with: a table of failures and fixes, the files you changed, and anything you
could not fix.
