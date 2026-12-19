# DesignDojo

A web platform where students and interview-prep learners master **High-Level Design (HLD)** and **Low-Level Design (LLD)** through bite-sized MDX lessons, an interactive React Flow architecture board, pattern drills, and gamified progress.

Core loop: **Learn → Draw → Drill → Earn XP**.

## Tech Stack
- **Frontend & API:** Next.js (App Router) + TypeScript + Tailwind CSS + Next.js Route Handlers
- **Auth:** Auth.js v5 (Google & GitHub OAuth; dev-only demo sign-in when `NODE_ENV !== "production"`)
- **Database:** PostgreSQL 16 with Prisma ORM
- **Cache & Leaderboard:** Redis 7 (`ioredis`, graceful fallback when unavailable)
- **Content:** MDX files in `content/lessons/{hld,lld}/`
- **HLD Canvas (Phase 2):** React Flow (`@xyflow/react`)
- **Code Editor & Runner (Phase 4):** Monaco + Judge0 CE
- **Testing:** Vitest (unit) + Playwright (E2E)

## Build Status
- [x] **Phase 1 — Foundation:** Repo setup, Docker Compose (Postgres + Redis), Prisma schema, Auth.js v5, 8 HLD + 8 LLD MDX lessons, one-time server-side `+20 XP` lesson completion, timezone-safe streak math, Progress page, unit tests, and Phase 1 E2E test.
- [ ] **Phase 2 — HLD Board**
- [ ] **Phase 3 — LLD Quizzes & Gamification**
- [ ] **Phase 4 — Refactor Challenges**
- [ ] **Phase 5 — Polish**

## One-Command Local Infrastructure Start
```bash
cp .env.example .env
docker compose up -d
```

Then install dependencies, push/migrate the database, seed the 16 lessons + badges, and start the dev server:
```bash
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** In development (`NODE_ENV !== "production"`), `/signin` shows a **Dev-only Demo Sign-In** form so you can test XP, streaks, and E2E flows without configuring Google/GitHub OAuth keys. Set `ENABLE_DEV_AUTH="false"` to hide it locally.

## Environment Variables
| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string (matches `docker-compose.yml` by default) |
| `REDIS_URL` | Recommended | Redis connection string for leaderboards & caching |
| `AUTH_SECRET` | Yes | Random secret for Auth.js JWT signing (`npx auth secret`) |
| `AUTH_URL` | Yes | Base URL (`http://localhost:3000` locally) |
| `AUTH_TRUST_HOST` | Yes (local/proxy) | Set to `true` for trusted reverse proxies |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Prod OAuth | Google OAuth credentials |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | Prod OAuth | GitHub OAuth credentials |
| `ENABLE_DEV_AUTH` | Optional | Dev-only demo login toggle (ignored in production) |
| `JUDGE0_API_URL` / `JUDGE0_API_KEY` | Phase 4 | Judge0 CE endpoint and optional API key |

## Scripts
```bash
npm run dev         # Start Next.js dev server
npm run build       # Production build
npm run lint        # ESLint
npm run typecheck   # TypeScript strict check
npm test            # Vitest unit tests (XP, streak, badges)
npm run test:e2e    # Playwright E2E tests (requires running Postgres)
npm run db:seed     # Seed lessons & badges from MDX / catalog
```

## Key Invariants
- **No XP farming:** `XpEvent` enforces `@@unique([userId, sourceType, sourceId])` inside a Prisma transaction.
- **Timezone-safe streaks:** `src/domain/streak.ts` converts timestamps to the user's validated IANA timezone (`YYYY-MM-DD`) and compares UTC midnight epochs to prevent DST off-by-one bugs.
- **Server-only XP:** Clients never supply XP values; rewards are computed strictly on the server.
