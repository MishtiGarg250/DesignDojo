import type { PrismaClient } from "@prisma/client";
import { BADGE_CATALOG } from "../../src/domain/gamification/badges";

export async function seedBadges(prisma: PrismaClient): Promise<void> {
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
