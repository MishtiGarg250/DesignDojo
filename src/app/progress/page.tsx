import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, CheckCircle2, Flame, Smartphone, Sparkles } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { BADGE_CATALOG } from "@/domain/gamification/badges";
import { getUserProgressSummary } from "@/server/services/gamification.service";

export const metadata: Metadata = {
  title: "Progress",
};

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/signin?redirect_url=/progress");
  }

  const summary = await getUserProgressSummary(session.user.id);
  if (!summary) {
    redirect("/signin?redirect_url=/progress");
  }

  const earnedKeys = new Set(summary.badges.map((b) => b.key));

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8 sm:py-12">
      <header className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight text-fg">Your Progress</h1>
        <p className="text-sm text-fg-muted">
          Signed in as {summary.user.name ?? summary.user.email} · Timezone: {summary.user.timezone}
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Level &amp; XP
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-fg">Level {summary.progress.level}</span>
            <span className="text-sm font-semibold text-fg-muted">{summary.progress.xp} XP</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={summary.progress.percentComplete}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progress to next level"
            className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
          >
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${summary.progress.percentComplete}%` }}
            />
          </div>
          <p className="text-xs text-fg-muted">
            {summary.progress.xpForNextLevel} XP until Level {summary.progress.level + 1}
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-warning">
            <Flame className="h-4 w-4" aria-hidden="true" />
            Daily Streak
          </div>
          <p className="text-3xl font-extrabold text-fg">
            {summary.streak.current} day{summary.streak.current === 1 ? "" : "s"}
          </p>
          <p className="text-xs text-fg-muted">Longest streak: {summary.streak.longest} days</p>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            DesignDojo lessons
          </div>
          <p className="text-3xl font-extrabold text-fg">
            {summary.completedLessons.length} / {summary.totalLessons}
          </p>
          <Link href="/designdojo/learn" className="inline-block text-xs font-semibold text-accent hover:underline">
            Continue learning →
          </Link>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-success">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            ComposeCamp steps
          </div>
          <p className="text-3xl font-extrabold text-fg">
            {summary.completedRoadmapItems.length} / {summary.totalRoadmapItems}
          </p>
          <Link href="/composecamp" className="inline-block text-xs font-semibold text-accent hover:underline">
            Open the roadmap →
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-accent" aria-hidden="true" />
          <h2 className="text-xl font-bold text-fg">Badges</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGE_CATALOG.map((badge) => {
            const unlocked = earnedKeys.has(badge.key);
            return (
              <div
                key={badge.key}
                className={`rounded-xl border p-4 ${
                  unlocked
                    ? "border-accent/40 bg-accent/5"
                    : "border-border bg-surface opacity-65"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-fg">{badge.name}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      unlocked ? "bg-success/15 text-success" : "bg-surface-muted text-fg-muted"
                    }`}
                  >
                    {unlocked ? "Earned" : "Locked"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-fg-muted">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
