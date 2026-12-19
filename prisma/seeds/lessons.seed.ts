import type { PrismaClient } from "@prisma/client";
import { getLessonMetaList } from "../../src/lib/content/mdx";

export async function seedLessons(prisma: PrismaClient): Promise<void> {
  const lessons = getLessonMetaList();
  for (const lesson of lessons) {
    await prisma.lesson.upsert({
      where: {
        track_slug: {
          track: lesson.track,
          slug: lesson.slug,
        },
      },
      update: {
        title: lesson.title,
        summary: lesson.summary,
        order: lesson.order,
        xpReward: lesson.xpReward,
      },
      create: {
        track: lesson.track,
        slug: lesson.slug,
        title: lesson.title,
        summary: lesson.summary,
        order: lesson.order,
        xpReward: lesson.xpReward,
      },
    });
  }
  console.log(`Seeded ${lessons.length} lessons.`);
}
