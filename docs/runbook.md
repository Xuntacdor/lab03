# Runbook – Campus Cart

## Service overview
- **Frontend URL:** https://campus-cart-sand.vercel.app (Vercel, static Vite build)
- **Backend URL:** https://campus-cart-api.onrender.com (Render web service, Singapore)
- **Health check:** https://campus-cart-api.onrender.com/health → `{"status":"ok","db":"ok"}`
- **Liveness:** https://campus-cart-api.onrender.com/api/health → `{"status":"ok"}`
- **Database:** Supabase PostgreSQL (project `qjswynbiuocaawaslmvd`, `ap-southeast-1`),
  reached through the **Session pooler** (`aws-1-ap-southeast-1.pooler.supabase.com:5432`).
- **Owners (on-call this week):** Security & DevOps lead; Backend lead as backup.

Architecture:

```
Browser ──► Vercel (React build; VITE_API_URL) ──► Render (Express API, JSON logs)
                                                     │ DATABASE_URL
                                                     ▼
                                              Supabase PostgreSQL
```

## Run locally

```bash
docker compose up -d db        # PostgreSQL 16 on localhost:5433 (db: campus_cart)
cp .env.example server/.env    # then adjust DATABASE_URL if needed
npm install
npm run db:deploy              # apply migrations + generate Prisma client
npm run dev                    # client :5173, API :3000
```

Checks:

```bash
npm test                       # server API tests (isolated `test` schema) + client tests
npm run lint
npm run build
curl http://localhost:3000/health   # {"status":"ok","db":"ok"}
```

## Environment variables

| Name | Where set | Purpose / example |
|------|-----------|-------------------|
| `DATABASE_URL` | `server/.env` (local), Render env (prod) | PostgreSQL connection string. Supabase **Session pooler** URI, includes the DB password. Never commit it. |
| `PORT` | `server/.env` (local) | API port; Render injects its own `PORT`. |
| `CORS_ORIGINS` | Render env | Comma-separated browser origins allowed to call the API. Prod: `https://campus-cart-sand.vercel.app`. |
| `LOG_LEVEL` | Render env / `.env` | `trace｜debug｜info｜warn｜error｜silent`. Prod: `info`. |
| `NODE_ENV` | Render env | `production`. |
| `VITE_API_URL` | Vercel env (build-time) | `https://campus-cart-api.onrender.com`. Baked into the client bundle at build. |

The API **fails fast** on startup if `DATABASE_URL` is missing (`assertRequiredEnv`).
`VITE_*` values are build-time only: changing `VITE_API_URL` requires a new Vercel build.

## Deploy

### Backend (Render)
- Service: `campus-cart-api` (`srv-dcchkgmq1p3s7387hnrg`), repo `Xuntacdor/lab03`, branch `main`.
- **Auto-deploy:** every push/merge to `main` triggers a deploy (Render is connected to the repo).
- **Build:** `npm ci --include=dev && prisma generate && npm run build -w server && prisma migrate deploy`.
- **Start:** `npm run start -w server` (`node server/dist/index.js`).
- **Health check path:** `/health` (Render marks the deploy unhealthy if it isn't 200).
- Manual redeploy: `render deploys create srv-dcchkgmq1p3s7387hnrg --confirm`.

### Frontend (Vercel)
- Project: `campus-cart` (org `nhatquang1223-3548s-projects`), repo root, output `client/dist`.
- **Deploy:** `vercel deploy --prod --yes` from the repo root. `vercel.json` sets the build
  command (`npm run build -w client`), output directory and the SPA rewrite to `index.html`.
- Set the build-time env once: `printf 'https://campus-cart-api.onrender.com' | vercel env add VITE_API_URL production`.

### Database (Supabase)
- Migrations live in `server/prisma/migrations/` (PostgreSQL baseline). Apply with
  `npx prisma migrate deploy` from `server/` (uses `DATABASE_URL`).

## Verify a deploy
1. `curl https://campus-cart-api.onrender.com/health` → `{"status":"ok","db":"ok"}`.
2. Open https://campus-cart-sand.vercel.app on a phone; the listing grid loads.
3. Open a listing (`/listings/<id>`) and reload it directly (SPA rewrite check).
4. Check Render logs: one JSON line per request with `req.id`, `req.method`, `req.url`,
   `res.statusCode`, `responseTime`.

## Roll back
- **Render:** Dashboard → `campus-cart-api` → *Deploys* → pick the last good deploy →
  *Redeploy* (or `render deploys create <service-id> --confirm` after reverting `main`).
- **Vercel:** Dashboard → `campus-cart` → *Deployments* → last good deployment →
  *Promote to Production* (instant, no rebuild). Or `git revert` + `vercel deploy --prod`.
- **Database:** migrations are additive and reviewed; restore from a Supabase backup if
  a destructive migration lands.

## Known issues / common alerts

| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| First request takes 30–60 s | Render free tier slept while idle | Wait/reload; open the app a few minutes before a demo |
| `/health` → 503, `db: down` | Bad `DATABASE_URL`, DB paused, or pooler down | Check Render env + Supabase dashboard; see `docs/postmortem-drill.md` |
| API requests blocked in the browser (CORS error) | Vercel URL missing from `CORS_ORIGINS` | Update `CORS_ORIGINS` on Render and redeploy |
| `P1001 Can't reach database` | Using the direct host (IPv6) instead of the pooler, or wrong password | Use the Session pooler URI; reset the DB password if needed |
| Frontend calls `localhost:3000` in prod | `VITE_API_URL` not set at build time | Set it in Vercel, redeploy |
| 413 on create | Request body over 100 kB | Reduce payload (the cap is intentional) |
| 429 | Rate limit (300 req/min per IP) | Back off / raise the limit if legitimate |
