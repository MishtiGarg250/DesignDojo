import Link from "next/link";
import { ArrowRight, BookOpen, Network, Swords, Trophy } from "lucide-react";

const STEPS = [
  {
    icon: BookOpen,
    title: "Learn",
    desc: "Bite-sized HLD & LLD lessons with 'Remember' tips, resources, and TypeScript snippets. +20 XP each.",
    href: "/learn",
  },
  {
    icon: Network,
    title: "Draw",
    desc: "Drag-and-drop React Flow architecture board with templates and a 6-rule design reviewer (Phase 2).",
    href: "/board",
  },
  {
    icon: Swords,
    title: "Drill",
    desc: "Pattern-spotting quizzes, Parking Lot class drills, and refactor challenges (Phases 3–4).",
    href: "/dojo",
  },
  {
    icon: Trophy,
    title: "Earn XP",
    desc: "Level up every 100 XP, keep your daily streak alive, unlock badges, and climb the leaderboard.",
    href: "/progress",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12 py-6">
      <section className="mx-auto max-w-2xl space-y-5 text-center">
        <span className="inline-flex items-center rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-accent">
          Phase 1 · Foundation Live
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-fg sm:text-5xl">
          Master System Design by Doing
        </h1>
        <p className="text-base text-fg-muted sm:text-lg">
          Built for students and interview-prep learners. Go from core HLD &amp; LLD concepts to
          reviewed architecture diagrams and pattern drills—all in one loop.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Start Learning
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/signin"
            className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-fg transition-colors hover:bg-surface-muted"
          >
            Sign in to Save XP
          </Link>
        </div>
      </section>

      <section aria-label="Core learning loop" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <Link
              key={step.title}
              href={step.href}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-surface-muted text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-bold text-fg group-hover:text-accent">{step.title}</h2>
              <p className="text-sm text-fg-muted">{step.desc}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
