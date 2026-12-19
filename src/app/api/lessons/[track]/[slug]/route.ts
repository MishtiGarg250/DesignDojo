import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { getLessonBySlug, trackParamSchema } from "@/lib/content/mdx";

interface RouteContext {
  params: Promise<{ track: string; slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { track, slug } = await context.params;
  const parsedTrack = trackParamSchema.safeParse(track.toLowerCase());
  if (!parsedTrack.success) {
    return NextResponse.json({ error: "Invalid track." }, { status: 400 });
  }

  const doc = getLessonBySlug(parsedTrack.data, slug);
  if (!doc) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  const session = await auth();
  let completed = false;
  if (session?.user?.id) {
    const lesson = await prisma.lesson.findUnique({
      where: { track_slug: { track: doc.meta.track, slug: doc.meta.slug } },
      select: { id: true },
    });
    if (lesson) {
      const existing = await prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId: session.user.id, lessonId: lesson.id } },
        select: { id: true },
      });
      completed = Boolean(existing);
    }
  }

  return NextResponse.json({
    data: {
      ...doc.meta,
      completed,
    },
  });
}
