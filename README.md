# DesignDojo

DesignDojo is a practice platform for High-Level Design (HLD) and Low-Level Design (LLD). It combines short lessons, an interactive architecture board, coding and design drills, and progress tracking.

## Tech stack

- **App:** Next.js App Router, React, TypeScript, and Tailwind CSS
- **Authentication:** Clerk (`@clerk/nextjs` v7, Core 3)
- **Database:** PostgreSQL with Prisma
- **Cache and leaderboard:** Redis with `ioredis` and a graceful fallback when unavailable
- **Lessons:** MDX files under `content/lessons/`
- **Architecture board:** React Flow (`@xyflow/react`)
- **Code runner:** Judge0 CE
- **Tests:** Vitest and Playwright

## Features

- HLD and LLD learning tracks with lesson completion and XP
- Architecture board with system components, notes, templates, saving, sharing, and design review
- LLD quizzes, class design drills, and refactoring challenges
- Progress, streaks, badges, and leaderboard
- Clerk sign-in and sign-up at `/signin` and `/signup`; the sign-up form uses the app's light color palette

## Local setup

1. Install Node.js 20.9 or later and npm.
2. Create a `.env` file in the project root with the values below. Use the Clerk development keys from your Clerk Dashboard. For local development, those keys should be for a development instance.
3. Configure PostgreSQL and Redis, then install dependencies and prepare the database:

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `REDIS_URL` | Recommended | Redis connection string; caching and leaderboard features can fall back when Redis is unavailable |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key for the selected Clerk instance |
| `CLERK_SECRET_KEY` | Yes | Matching Clerk secret key; keep it server-side |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Optional | Sign-in route; defaults to `/signin` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Optional | Sign-up route; defaults to `/signup` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Optional | Redirect after sign-in; commonly `/learn` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Optional | Redirect after sign-up; commonly `/learn` |
| `NEXT_PUBLIC_APP_URL` | Optional | Public app URL, such as `http://localhost:3000` |
| `JUDGE0_API_URL` | For code execution | Judge0 CE endpoint |
| `JUDGE0_API_KEY` | Optional | API key if the Judge0 endpoint requires one |

When using a Clerk custom domain, configure it in Clerk and use the matching keys from that instance. A development key and a production custom-domain key are not interchangeable.

## Useful commands

```bash
npm run dev          # Start the development server
npm run build        # Create a production build
npm run start        # Serve the production build
npm run typecheck    # Run TypeScript checks
npm test             # Run Vitest unit tests
npm run test:e2e     # Run Playwright tests
npm run db:seed      # Seed lessons and catalog data
npm run db:studio    # Open Prisma Studio
```

## Project layout

```text
content/lessons/     MDX lesson content
prisma/              Schema, migrations, and seed data
src/app/             Next.js routes and API handlers
src/components/      Shared UI and feature components
src/domain/          Board, dojo, and gamification logic
src/lib/             Auth and infrastructure helpers
src/server/services/ Server-side application services
tests/               Unit and end-to-end tests
```
