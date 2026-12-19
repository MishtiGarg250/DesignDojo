import { PrismaClient } from "@prisma/client";
import { getLessonMetaList } from "../src/lib/mdx";
import { BADGE_CATALOG } from "../src/domain/badges";

const prisma = new PrismaClient();

async function seedLessons() {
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

async function seedBadges() {
  for (const badge of BADGE_CATALOG) {
    await prisma.badge.upsert({
      where: { key: badge.key },
      update: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
      },
      create: {
        key: badge.key,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
      },
    });
  }
  console.log(`Seeded ${BADGE_CATALOG.length} badges.`);
}

async function main() {
  await seedLessons();
  await seedBadges();
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
