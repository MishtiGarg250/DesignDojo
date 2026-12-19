import type { Prisma, PrismaClient } from "@prisma/client";
import { BOARD_TEMPLATES } from "../../src/domain/board/templates";

export async function seedBoardTemplates(prisma: PrismaClient): Promise<void> {
  for (const template of BOARD_TEMPLATES) {
    await prisma.boardTemplate.upsert({
      where: { key: template.key },
      update: {
        title: template.title,
        description: template.description,
        difficulty: template.difficulty,
        order: template.order,
        graph: template.graph as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: template.key,
        title: template.title,
        description: template.description,
        difficulty: template.difficulty,
        order: template.order,
        graph: template.graph as unknown as Prisma.InputJsonValue,
      },
    });
  }
  console.log(`Seeded ${BOARD_TEMPLATES.length} board templates.`);
}
