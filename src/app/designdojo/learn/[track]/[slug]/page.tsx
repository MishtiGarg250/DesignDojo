import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { getLessonBySlug, getLessonMetaList, trackParamSchema } from "@/lib/content/mdx";
import { RememberTip } from "@/components/learn/remember-tip";
import { ResourceList } from "@/components/learn/resource-list";
import { CompleteLessonButton } from "@/components/learn/complete-lesson-button";

export const dynamic = "force-dynamic";

interface LessonPageProps {
  params: Promise<{ track: string; slug: string }>;
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { track, slug } = await params;
  const parsed = trackParamSchema.safeParse(track.toLowerCase());
  if (!parsed.success) return { title: "Lesson Not Found" };
  const doc = getLessonBySlug(parsed.data, slug);
  if (!doc) return { title: "Lesson Not Found" };
  return {
    title: `${doc.meta.title} (${doc.meta.track})`,
    description: doc.meta.summary,
  };
}

export default async function LessonDetailPage({ params }: LessonPageProps) {
  const { track, slug } = await params;
  const parsedTrack = trackParamSchema.safeParse(track.toLowerCase());
  if (!parsedTrack.success) notFound();

  const doc = getLessonBySlug(parsedTrack.data, slug);
  if (!doc) notFound();

  const trackLessons = getLessonMetaList(parsedTrack.data);
  const currentIndex = trackLessons.findIndex((l) => l.slug === doc.meta.slug);
  const prevLesson = currentIndex > 0 ? trackLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < trackLessons.length - 1
      ? trackLessons[currentIndex + 1]
      : null;

  const session = await auth();
  let completed = false;
  if (session?.user?.id) {
    try {
      const dbLesson = await prisma.lesson.findUnique({
        where: { track_slug: { track: doc.meta.track, slug: doc.meta.slug } },
        select: { id: true },
      });
      if (dbLesson) {
        const existing = await prisma.lessonProgress.findUnique({
          where: { userId_lessonId: { userId: session.user.id, lessonId: dbLesson.id } },
          select: { id: true },
        });
        completed = Boolean(existing);
      }
    } catch {
      completed = false;
    }
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-5 py-10 sm:px-8 sm:py-12">
      <Link
        href="/designdojo/learn"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all lessons
      </Link>

      <header className="space-y-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-accent">
            {doc.meta.track} · Lesson {doc.meta.order}
          </span>
          <span className="inline-flex items-center gap-1 text-fg-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {doc.meta.estimatedMinutes} min
          </span>
          <span className="text-accent">+{doc.meta.xpReward} XP</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
          {doc.meta.title}
        </h1>
        <p className="text-base text-fg-muted">{doc.meta.summary}</p>
      </header>

      <div className="prose prose-neutral max-w-none text-[#2c2926] prose-headings:scroll-mt-20 prose-headings:font-bold prose-headings:text-[#141413] prose-p:leading-7 prose-p:text-[#2c2926] prose-strong:font-semibold prose-strong:text-[#141413] prose-li:text-[#2c2926] prose-a:font-semibold prose-a:text-[#141413] prose-a:underline prose-a:decoration-[#141413]/40 hover:prose-a:decoration-[#141413] prose-code:text-[#141413] prose-blockquote:border-[#141413]/30 prose-blockquote:text-[#44403c]">
        <MDXRemote source={doc.content} />
      </div>

      <RememberTip tip={doc.meta.remember} />

      <ResourceList resources={doc.meta.resources} />

      <div className="pt-4">
        <CompleteLessonButton
          track={parsedTrack.data}
          slug={doc.meta.slug}
          xpReward={doc.meta.xpReward}
          initialCompleted={completed}
          isAuthenticated={Boolean(session?.user?.id)}
        />
      </div>

      <nav
        aria-label="Lesson navigation"
        className="flex flex-col justify-between gap-3 border-t border-border pt-6 sm:flex-row"
      >
        {prevLesson ? (
          <Link
            href={`/designdojo/learn/${parsedTrack.data}/${prevLesson.slug}`}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-fg transition-colors hover:border-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {prevLesson.title}
          </Link>
        ) : (
          <span />
        )}
        {nextLesson && (
          <Link
            href={`/designdojo/learn/${parsedTrack.data}/${nextLesson.slug}`}
            className="inline-flex items-center justify-end gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-fg transition-colors hover:border-accent"
          >
            {nextLesson.title}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
