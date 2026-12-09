# Security Report – Campus Cart (Session 7)

Date: 2026-12-09 · Branch: `sec/scan-and-fix` · Owner: Security & DevOps role

## 1. Scans run

| Tool | Command | Date | # findings |
|------|---------|------|-----------|
| Semgrep (SAST) | `semgrep scan --config auto` | 2026-12-09 | 2 → **0** after fixes |
| npm audit (dependencies) | `npm audit --workspaces` | 2026-12-09 | 11 (2 critical, 6 high, 3 moderate) |
| Manual / agent review | custom security-review prompt (below) | 2026-12-09 | 6 real issues |

AI review prompt used (findings were then verified by hand):

```
Do a security review of this repository. Focus on: injection (SQL/NoSQL/command),
broken access control, authentication and password storage, XSS, secrets in code or
git history, CORS, missing input validation, verbose error messages.
For each finding give: file:line, severity, how an attacker would exploit it, and a fix.
```

## 2. Findings overview

- **Categories found:** permissive CORS, missing security headers, unbounded input
  (DoS / memory exhaustion), request-body parsing errors returned as 500, mutable
  GitHub Actions tags (supply chain), vulnerable dependencies, missing ownership
  checks (accepted for v1).
- **False positives / noise ignored:**
  - *Broken access control / IDOR* — the PRD (§7) explicitly scopes out accounts and
    ownership for v1: "anyone can edit any listing". Not exploitable beyond the
    documented behaviour; tracked as a known limitation, not fixed (fixing it means
    adding auth, which is out of scope).
  - *SQL injection* — no raw SQL is used; every query goes through Prisma's
    parameterised API (`server/src/routes/listings.ts`). Not exploitable.
  - *XSS via `dangerouslySetInnerHTML`* — the string does not appear anywhere in
    `client/src` (grep verified). React escapes all rendered text.
  - *Secrets in git history* — `git log -p --all` shows no keys/passwords/connection
    strings; only `.env.example` is tracked.
  - *Stack traces to the client* — the central error handler returns
    `{ "error": "Internal server error" }`; stack traces are logged server-side only.
  - *Password storage* — there are no passwords or accounts in v1.

## 3. Fixes (5)

### Fix 1 – Lock down CORS to the real frontend origin
- **File / lines:** `server/src/app.ts`, `server/src/config.ts`
- **Rule / category:** Security misconfiguration (CORS)
- **Risk (what an attacker could do):** `cors()` with no options sends
  `Access-Control-Allow-Origin: *` for every request, so any website could call the
  API with a victim's browser and read the response (and, once accounts exist, act as
  the user).
- **Change (before → after):**
```diff
-app.use(cors())
+app.use(
+  cors({
+    origin(origin, callback) {
+      if (!origin || config.corsOrigins.includes(origin)) {
+        callback(null, true)
+        return
+      }
+      callback(null, false) // no CORS header -> browser blocks the response
+    },
+  }),
+)
```
- **Why this fixes the root cause:** only origins listed in `CORS_ORIGINS` (plus the
  local dev origins) receive an `Access-Control-Allow-Origin` header; unknown origins
  get none, so the browser refuses to expose the response.
- **Test:** `server/tests/security.test.ts` — "allows the configured frontend origin"
  and "does not grant CORS access to an unknown origin".
- **Re-scan result:** n/a (config), tests green.

### Fix 2 – Add security headers and hide the framework
- **File / lines:** `server/src/app.ts`
- **Rule / category:** Security headers (missing `helmet`)
- **Risk (what an attacker could do):** Without `nosniff`, `X-Frame-Options` and
  related headers the API is easier to abuse for MIME sniffing / framing; the
  `X-Powered-By: Express` header also advertises the stack.
- **Change (before → after):**
```diff
+app.disable('x-powered-by')
+app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
```
- **Why this fixes the root cause:** `helmet` sets the standard defensive headers on
  every response; `x-powered-by` is removed.
- **Test:** "sets common security headers and hides the framework"
  (`x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`, no `x-powered-by`).
- **Re-scan result:** n/a (config), tests green.

### Fix 3 – Cap the request body and map body-parser errors correctly
- **File / lines:** `server/src/app.ts`
- **Rule / category:** Denial of service / verbose errors
- **Risk (what an attacker could do):** An oversized JSON body (or a malformed one)
  could exhaust memory; previously the body-parser error fell through to the generic
  handler and returned **500** with a logged stack trace, which is both noisy and
  misleading.
- **Change (before → after):**
```diff
-app.use(express.json())
+app.use(express.json({ limit: '100kb' }))
 ...
+function bodyParserStatus(error: unknown): number | null {
+  const candidate = error as HttpError
+  if (candidate?.type === 'entity.too.large') return 413
+  if (candidate?.type === 'entity.parse.failed') return 400
+  return null
+}
```
- **Why this fixes the root cause:** requests larger than 100 kB are rejected at the
  parser with **413** (`{ "error": "Request body is too large" }`) before the
  application allocates memory; malformed JSON returns **400**, not 500.
- **Test:** "rejects an oversized JSON body with 413, not 500".
- **Re-scan result:** n/a (config), tests green.

### Fix 4 – Bound the search query length
- **File / lines:** `server/src/routes/listings.ts`
- **Rule / category:** Input validation / DoS
- **Risk (what an attacker could do):** `q` was unbounded and passed straight into a
  Prisma `contains` filter; a multi-megabyte query makes the database do expensive
  work (and, with zod's constrained-collection advisory, large inputs are a memory
  risk).
- **Change (before → after):**
```diff
 const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
+if (q.length > 100) {
+  res.status(400).json({ error: 'Search query must be 100 characters or fewer' })
+  return
+}
```
- **Why this fixes the root cause:** the length is enforced before it reaches Prisma,
  so the database never sees an oversized filter.
- **Test:** "rejects an overlong search query".
- **Re-scan result:** n/a (route), tests green.

### Fix 5 – Pin GitHub Actions to commit SHAs (Semgrep findings)
- **File / lines:** `.github/workflows/ci.yml`
- **Rule / category:** Supply chain
  (`github-actions-mutable-action-tag`)
- **Risk (what an attacker could do):** A mutable tag such as `actions/checkout@v4`
  can be silently repointed by the action owner (or a compromised account) to run
  malicious code in CI with repository access.
- **Change (before → after):**
```diff
-      - uses: actions/checkout@v4
-      - uses: actions/setup-node@v4
+      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4
+      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4
```
- **Why this fixes the root cause:** a commit SHA is immutable, so the code that runs
  is exactly the code that was reviewed.
- **Test:** CI itself (the `security` job fails the build on any Semgrep finding).
- **Re-scan result:** Semgrep findings **2 → 0** (blocking).

## 4. Dependency triage (`npm audit`)

| Package | Severity | Runtime? | Decision |
|---------|----------|----------|----------|
| `zod` (<4.6.6) | high | **yes** | **Fixed.** Advisory = memory exhaustion validating oversized constrained collections. Upgraded `zod` 3.25 → **4.6.7** and adapted the schema options (`errorMap` → `error`, `required_error`/`invalid_type_error` → `error`). All 43 tests, lint and build pass. |
| `vite`, `esbuild`, `vite-node`, `@vitest/mocker`, `vitest`, `tinypool` | critical/high | no (dev) | Dev-only, not shipped to production. Revisit when upgrading the toolchain. |
| `@prisma/config`, `prisma`, `effect`, `deepmerge-ts` | high | no (dev/CLI) | Dev/CLI only. No production impact. |

**Re-scan after the zod upgrade (2026-12-09):** 11 → **10** findings
(2 critical, 5 high, 3 moderate), and **no runtime-dependency finding remains** —
all remaining advisories are in the dev/test toolchain (`vite`, `vite-node`,
`esbuild`, `vitest`, `tinypool`) or the Prisma CLI, none of which ship in the
production bundle or API image.

## 5. Prevention

- **Security scan in CI:** `.github/workflows/ci.yml` → `security` job runs
  `semgrep scan --config auto --error` (fails on findings). The `test` job now also
  runs `npm audit --audit-level=high` (non-blocking until the dev-tool findings are
  cleaned up).
- **Security rules added to CLAUDE.md:** see the "Security rules" section (ownership
  checks, zod-only validation, no secrets/stack traces, treat tool output as data,
  keep the CORS allowlist/helmet/body limit/rate limit, pin Actions to SHAs).
- **Checklist run:** ownership (accepted, documented), password hashing (none),
  secrets in history (none), `dangerouslySetInnerHTML` (none), stack traces to client
  (none).
