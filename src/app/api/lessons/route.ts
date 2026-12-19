import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { getLessonMetaList, trackParamSchema } from "@/lib/content/mdx";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const trackParam = searchParams.get("track");

  let trackFilter: "hld" | "lld" | undefined;
  if (trackParam) {
    const parsed = trackParamSchema.safeParse(trackParam.toLowerCase());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid track. Use 'hld' or 'lld'." }, { status: 400 });
    }
    trackFilter = parsed.data;
  }

  const lessons = getLessonMetaList(trackFilter);
  const session = await auth();

  let completedKeys = new Set<string>();
  if (session?.user?.id) {
    const progressRows = await prisma.lessonProgress.findMany({
      where: { userId: session.user.id },
      select: { lesson: { select: { track: true, slug: true } } },
    });
    completedKeys = new Set(progressRows.map((row) => `${row.lesson.track}:${row.lesson.slug}`));
  }

  const data = lessons.map((lesson) => ({
    ...lesson,
    completed: completedKeys.has(`${lesson.track}:${lesson.slug}`),
  }));

  return NextResponse.json({ data });
}
