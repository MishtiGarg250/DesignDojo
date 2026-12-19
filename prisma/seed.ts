import { PrismaClient } from "@prisma/client";
import { seedLessons } from "./seeds/lessons.seed";
import { seedBadges } from "./seeds/badges.seed";

const prisma = new PrismaClient();

async function main() {
  await seedLessons(prisma);
  await seedBadges(prisma);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
