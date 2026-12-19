import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { boardGraphSchema, type BoardGraph } from "@/domain/board/types";
import { BOARD_TEMPLATES } from "@/domain/board/templates";
import { reviewBoardDesign } from "@/domain/board/design-review";
import { XP_REWARDS } from "@/domain/gamification/xp";
import { awardXpOnce } from "@/server/services/gamification.service";

function generateShareSlug(): string {
  return crypto.randomBytes(6).toString("base64url").toLowerCase();
}

export async function listBoardTemplates() {
  try {
    const dbTemplates = await prisma.boardTemplate.findMany({
      orderBy: { order: "asc" },
    });
    if (dbTemplates.length > 0) {
      return dbTemplates.map((t) => ({
        key: t.key,
        title: t.title,
        description: t.description,
        difficulty: t.difficulty,
        order: t.order,
        graph: boardGraphSchema.parse(t.graph),
      }));
    }
  } catch {
    // Fall back to static domain templates if DB isn't seeded/available yet.
  }

  return BOARD_TEMPLATES.map((t) => ({ ...t }));
}

export async function listUserBoards(ownerId: string) {
  const boards = await prisma.board.findMany({
    where: { ownerId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      templateKey: true,
      isPublic: true,
      shareSlug: true,
      graph: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return boards.map((b) => {
    const parsed = boardGraphSchema.safeParse(b.graph);
    const nodeCount = parsed.success ? parsed.data.nodes.filter((n) => n.data.kind !== "note").length : 0;
    const edgeCount = parsed.success ? parsed.data.edges.length : 0;
    return {
      id: b.id,
      title: b.title,
      description: b.description,
      templateKey: b.templateKey,
      isPublic: b.isPublic,
      shareSlug: b.shareSlug,
      nodeCount,
      edgeCount,
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
    };
  });
}

export async function createBoard(input: {
  ownerId: string;
  title?: string;
  description?: string;
  templateKey?: string;
}) {
  let graph: BoardGraph = { nodes: [], edges: [] };
  let title = input.title?.trim() || "Untitled Architecture";
  let description = input.description?.trim() || null;
  let templateKey: string | null = null;

  if (input.templateKey) {
    const dbTemplate = await prisma.boardTemplate.findUnique({
      where: { key: input.templateKey },
    });
    if (dbTemplate) {
      graph = boardGraphSchema.parse(dbTemplate.graph);
      title = input.title?.trim() || dbTemplate.title;
      description = input.description?.trim() || dbTemplate.description;
      templateKey = dbTemplate.key;
    } else {
      const staticTemplate = BOARD_TEMPLATES.find((t) => t.key === input.templateKey);
      if (!staticTemplate) return null;
      graph = structuredClone(staticTemplate.graph);
      title = input.title?.trim() || staticTemplate.title;
      description = input.description?.trim() || staticTemplate.description;
      templateKey = staticTemplate.key;
    }
  }

  return prisma.board.create({
    data: {
      ownerId: input.ownerId,
      title,
      description,
      templateKey,
      graph: graph as unknown as Prisma.InputJsonValue,
    },
    select: {
      id: true,
      title: true,
      description: true,
      graph: true,
      isPublic: true,
      shareSlug: true,
      templateKey: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getOwnedBoard(boardId: string, ownerId: string) {
  const board = await prisma.board.findFirst({
    where: { id: boardId, ownerId },
  });
  if (!board) return null;
  const parsed = boardGraphSchema.safeParse(board.graph);
  return {
    ...board,
    graph: parsed.success ? parsed.data : { nodes: [], edges: [] },
  };
}

export async function updateOwnedBoard(
  boardId: string,
  ownerId: string,
  data: { title?: string; description?: string | null; graph?: BoardGraph }
) {
  const existing = await prisma.board.findFirst({
    where: { id: boardId, ownerId },
    select: { id: true },
  });
  if (!existing) return null;

  const updated = await prisma.board.update({
    where: { id: boardId },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.graph !== undefined
        ? { graph: data.graph as unknown as Prisma.InputJsonValue }
        : {}),
    },
  });

  const parsed = boardGraphSchema.safeParse(updated.graph);
  return {
    ...updated,
    graph: parsed.success ? parsed.data : { nodes: [], edges: [] },
  };
}

export async function deleteOwnedBoard(boardId: string, ownerId: string): Promise<boolean> {
  const result = await prisma.board.deleteMany({
    where: { id: boardId, ownerId },
  });
  return result.count > 0;
}

export async function setBoardShareState(boardId: string, ownerId: string, isPublic: boolean) {
  const existing = await prisma.board.findFirst({
    where: { id: boardId, ownerId },
    select: { id: true, shareSlug: true },
  });
  if (!existing) return null;

  let shareSlug = existing.shareSlug;
  if (isPublic && !shareSlug) {
    shareSlug = generateShareSlug();
  }

  return prisma.board.update({
    where: { id: boardId },
    data: { isPublic, shareSlug },
    select: { id: true, isPublic: true, shareSlug: true },
  });
}

export async function getPublicBoardBySlug(shareSlug: string) {
  const board = await prisma.board.findFirst({
    where: { shareSlug, isPublic: true },
    include: {
      owner: { select: { name: true } },
    },
  });
  if (!board) return null;
  const parsed = boardGraphSchema.safeParse(board.graph);
  return {
    id: board.id,
    title: board.title,
    description: board.description,
    shareSlug: board.shareSlug,
    ownerName: board.owner.name ?? "Anonymous Architect",
    updatedAt: board.updatedAt.toISOString(),
    graph: parsed.success ? parsed.data : { nodes: [], edges: [] },
  };
}

export async function forkPublicBoard(shareSlug: string, newOwnerId: string) {
  const source = await prisma.board.findFirst({
    where: { shareSlug, isPublic: true },
  });
  if (!source) return null;

  return prisma.board.create({
    data: {
      ownerId: newOwnerId,
      title: `${source.title} (Fork)`,
      description: source.description,
      templateKey: source.templateKey,
      graph: source.graph as Prisma.InputJsonValue,
    },
    select: { id: true, title: true },
  });
}

/**
 * Authoritatively runs the 6-rule design review on the server.
 * Awards +25 XP once per user for their first passing board (prevents XP farming via duplicate boards).
 */
export async function reviewOwnedBoardAndAward(
  boardId: string,
  ownerId: string,
  submittedGraph?: BoardGraph
) {
  const board = await getOwnedBoard(boardId, ownerId);
  if (!board) return null;

  const graphToReview = submittedGraph ?? board.graph;
  const review = reviewBoardDesign(graphToReview);

  let xpResult = null;
  if (review.allPassed) {
    xpResult = await awardXpOnce({
      userId: ownerId,
      sourceType: "BOARD_REVIEW_PASS",
      sourceId: "first_board_pass",
      amount: XP_REWARDS.BOARD_REVIEW_PASS,
    });
  }

  return {
    review,
    xp: xpResult,
  };
}
