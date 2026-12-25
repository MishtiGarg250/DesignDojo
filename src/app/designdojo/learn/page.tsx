import type { Metadata } from "next";
import Link from "next/link";
import { Blocks, CheckCircle2, Clock, Network } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { getLessonMetaList, type LessonFrontmatter } from "@/lib/content/mdx";

export const metadata: Metadata = {
  title: "Learn",
  description: "High-Level and Low-Level System Design lessons with tips, snippets, and XP.",
};

export const dynamic = "force-dynamic";

function LessonGrid({
  title,
  subtitle,
  icon,
  lessons,
  completedKeys,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  lessons: LessonFrontmatter[];
  completedKeys: Set<string>;
}) {
  const completedCount = lessons.filter((l) => completedKeys.has(`${l.track}:${l.slug}`)).length;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
            {icon}
          </span>
          <div>
            <h2 className="text-xl font-bold text-fg">{title}</h2>
            <p className="text-sm text-fg-muted">{subtitle}</p>
          </div>
        </div>
        <span className="rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-semibold text-fg-muted">
          {completedCount} / {lessons.length} completed
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {lessons.map((lesson) => {
          const isCompleted = completedKeys.has(`${lesson.track}:${lesson.slug}`);
          const trackSlug = lesson.track.toLowerCase();
          return (
            <Link
              key={`${lesson.track}:${lesson.slug}`}
              href={`/designdojo/learn/${trackSlug}/${lesson.slug}`}
              className={`group flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors hover:border-accent ${
                isCompleted ? "border-success/40 bg-success/5" : "border-border bg-surface"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-fg-muted">Lesson {lesson.order}</span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Done
                    </span>
                  ) : (
                    <span className="text-accent">+{lesson.xpReward} XP</span>
                  )}
                </div>
                <h3 className="text-base font-bold text-fg group-hover:text-accent">
                  {lesson.title}
                </h3>
                <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">
                  {lesson.summary}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-fg-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {lesson.estimatedMinutes} min read
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default async function LearnPage() {
  const lessons = getLessonMetaList();
  const hldLessons = lessons.filter((l) => l.track === "HLD");
  const lldLessons = lessons.filter((l) => l.track === "LLD");

  const session = await auth();
  let completedKeys = new Set<string>();
  if (session?.user?.id) {
    try {
      const rows = await prisma.lessonProgress.findMany({
        where: { userId: session.user.id },
        select: { lesson: { select: { track: true, slug: true } } },
      });
      completedKeys = new Set(rows.map((r) => `${r.lesson.track}:${r.lesson.slug}`));
    } catch {
      completedKeys = new Set();
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-5 py-10 sm:px-8 sm:py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-fg">Learn System Design</h1>
        <p className="max-w-2xl text-sm text-fg-muted sm:text-base">
          Short, interview-focused lessons backed by MDX. Complete any lesson to earn +20 XP once
          and keep your daily streak going.
        </p>
      </header>

      <LessonGrid
        title="High-Level Design (HLD)"
        subtitle="Scaling, traffic routing, data tiers, async queues, and resilience."
        icon={<Network className="h-5 w-5" aria-hidden="true" />}
        lessons={hldLessons}
        completedKeys={completedKeys}
      />

      <LessonGrid
        title="Low-Level Design (LLD)"
        subtitle="SOLID principles and core object-oriented design patterns in TypeScript."
        icon={<Blocks className="h-5 w-5" aria-hidden="true" />}
        lessons={lldLessons}
        completedKeys={completedKeys}
      />
    </div>
  );
}
