# Postmortem – "API can't reach the database" (drill)  (blameless)

- **Date:** 2026-12-09 · **Duration:** ~3 minutes (drill) · **Severity:** SEV2
- **Detected by:** readiness probe `GET /health` returning 503 + error logs
- **Drill setup:** ran the production build (`node server/dist/index.js`) with a
  deliberately unreachable `DATABASE_URL` (`127.0.0.1:5999`) to simulate a bad
  environment configuration after a deploy. No real users or data were affected.

## Summary
The API started normally and served `/api/health` (liveness), but every request that
touched the database failed. `GET /health` returned **503** and `GET /api/listings`
returned **500** with a `requestId`. The cause was an unreachable database host in
`DATABASE_URL`. Restarting with the correct connection string restored service.

## Timeline
| Time (UTC) | Event |
|------------|-------|
| 08:19:38 | Drill starts: API booted with `DATABASE_URL=…@127.0.0.1:5999` |
| 08:19:40 | `GET /health` → **503** `{"status":"error","db":"down"}` |
| 08:19:40 | `GET /api/listings` → **500** `{"error":"Internal error","requestId":"334ba0a7…"}` |
| 08:19:40 | Logs show `PrismaClientInitializationError: Can't reach database server at 127.0.0.1:5999` |
| 08:19:40 | `GET /api/health` still **200** (process is alive) |
| 08:19:41 | Mitigation: restart with the correct `DATABASE_URL` |
| 08:19:43 | `GET /health` → **200** `{"status":"ok","db":"ok"}` — recovered |

## Root cause
The environment variable `DATABASE_URL` pointed at a host/port with no database
listener. The application was healthy at the process level (liveness OK) but not ready
to serve data (readiness down). This is the exact failure mode a bad env change or a
database outage produces.

## How we diagnosed it
1. **Golden signal:** readiness `/health` was 503 while liveness `/api/health` was 200,
   which isolated the problem to the database dependency, not the Node process.
2. **Logs:** filtered for `"level":50`. Every failing request had a `requestId` that
   matched the id returned to the client, so the client error and the server stack were
   correlated without exposing the stack to the user.
3. **What changed?** The only difference was `DATABASE_URL`. The prompt to the agent was:
   > Here are the last log lines (secrets removed) + `/health` output. List the 3 most
   > likely root causes ranked, with evidence, and what to check next.
   The agent ranked "unreachable DB host" first, which matched the Prisma error.
4. The agent's first guess was right this time; we still confirmed by checking that
   `/api/health` stayed 200 (ruling out a crashed process) and that the error was
   `PrismaClientInitializationError` (ruling out a bad query).

## Fix
The `DATABASE_URL` was corrected and the service restarted. `/health` returned
`{"status":"ok","db":"ok"}` and the listing page loaded.

## What went well / what to improve
- Good: split liveness vs readiness checks made the DB dependency obvious in seconds;
  request ids made log correlation trivial; stacks stayed server-side.
- Improve: validate the DB connection at boot with a clear log message (we already
  fail fast on a *missing* variable; extend that to a quick connectivity check on start).

## Action items
| Action | Owner | Due |
|--------|-------|-----|
| Add a startup connectivity check that logs `database unreachable` and exits non-zero | Backend lead | before Demo Day |
| Keep Render health check on `/health` so a bad deploy is caught automatically | DevOps | done in `render.yaml` |
| Document the env-var change process in the runbook (who changes, how to verify) | DevOps | with runbook |
| Add an uptime ping on `/health` during the demo window | DevOps | Demo Day |
