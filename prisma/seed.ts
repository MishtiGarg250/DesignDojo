import { PrismaClient } from "@prisma/client";
import { seedLessons } from "./seeds/lessons.seed";
import { seedBadges } from "./seeds/badges.seed";
import { seedBoardTemplates } from "./seeds/templates.seed";

const prisma = new PrismaClient();

async function main() {
  await seedLessons(prisma);
  await seedBadges(prisma);
  await seedBoardTemplates(prisma);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
