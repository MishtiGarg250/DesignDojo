# Pixel Perfect



Pixel Perfect is the parent site for three services:

| Service | Path | What it is |
|---|---|---|
| DesignDojo | `/designdojo` | System design lessons, architecture board, drills and challenges |
| ComposeCamp | `/composecamp` | Android roadmap and articles |
| PixelFi | `/pixelfi` | Redirects to the separate PixelFi app (set in `next.config.ts`) |

DesignDojo and ComposeCamp share one account, XP total, streak and leaderboard. DesignDojo's old root URLs (`/learn`, `/board`, `/dojo`, `/challenges`) redirect to `/designdojo/...`.

## DesignDojo

DesignDojo is a practice platform for High-Level Design (HLD) and Low-Level Design (LLD). It combines short lessons, an interactive architecture board, coding and design drills, and progress tracking.

<img width="1902" height="876" alt="image" src="https://github.com/user-attachments/assets/0e9633f8-edfd-4dd3-858a-987eb6d991a3" />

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
- ComposeCamp Android roadmap with saved progress and 5 XP per step, awarded once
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
content/lessons/     DesignDojo MDX lessons
content/articles/    ComposeCamp MDX articles
prisma/              Schema, migrations, and seed data
src/app/             Next.js routes and API handlers
src/components/      Shared UI and feature components
src/domain/          Board, dojo, roadmap, and gamification logic
src/lib/             Auth and infrastructure helpers
src/server/services/ Server-side application services
tests/               Unit and end-to-end tests
```
