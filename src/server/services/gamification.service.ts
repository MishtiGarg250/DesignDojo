import { Prisma, type XpSourceType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { addXp, getLevelProgress, XP_REWARDS, type LevelProgress } from "@/domain/gamification/xp";
import { computeNextStreak, formatLocalDate, getActiveStreak, normalizeTimeZone } from "@/domain/gamification/streak";
import { evaluateEligibleBadges } from "@/domain/gamification/badges";
import { ROADMAP_ITEM_IDS } from "@/domain/roadmap/android";
import { syncLeaderboardAfterXpAward } from "@/server/services/leaderboard.service";

export interface AwardXpInput {
  userId: string;
  sourceType: XpSourceType;
  sourceId: string;
  amount: number;
  now?: Date;
}

export interface AwardXpResult {
  awarded: boolean;
  xpAdded: number;
  reason?: "already_awarded" | "user_not_found";
  progress: LevelProgress;
  currentStreak: number;
  longestStreak: number;
  leveledUp: boolean;
  newBadges: string[];
}

function isUniqueConstraintError(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

/**
 * Atomically awards one-time XP for (userId, sourceType, sourceId), updates level
 * and local-timezone streak, unlocks any newly earned badges, and syncs Redis.
 */
export async function awardXpOnce(input: AwardXpInput): Promise<AwardXpResult> {
  const now = input.now ?? new Date();

  const txResult = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: input.userId },
      select: {
        id: true,
        xp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
        timezone: true,
      },
    });

    if (!user) {
      return {
        awarded: false as const,
        reason: "user_not_found" as const,
        user: null,
        xpAdded: 0,
        leveledUp: false,
        newBadges: [] as string[],
      };
    }

    const tz = normalizeTimeZone(user.timezone);
    const localDate = formatLocalDate(now, tz);

    try {
      await tx.xpEvent.create({
        data: {
          userId: user.id,
          sourceType: input.sourceType,
          sourceId: input.sourceId,
          amount: input.amount,
          localDate,
        },
      });
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        return {
          awarded: false as const,
          reason: "already_awarded" as const,
          user,
          xpAdded: 0,
          leveledUp: false,
          newBadges: [] as string[],
        };
      }
      throw err;
    }

    const nextXp = addXp(user.xp, input.amount);
    const nextStreak = computeNextStreak({
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      lastActiveDate: user.lastActiveDate,
      now,
      timeZone: tz,
    });

    const updatedUser = await tx.user.update({
      where: { id: user.id },
      data: {
        xp: nextXp.xp,
        level: nextXp.level,
        currentStreak: nextStreak.currentStreak,
        longestStreak: nextStreak.longestStreak,
        lastActiveDate: nextStreak.lastActiveDate,
      },
      select: {
        id: true,
        xp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
        timezone: true,
      },
    });

    const newBadges = await unlockEligibleBadgesInTx(tx, updatedUser.id, updatedUser);

    return {
      awarded: true as const,
      reason: undefined,
      user: updatedUser,
      xpAdded: input.amount,
      leveledUp: nextXp.leveledUp,
      newBadges,
    };
  });

  if (txResult.awarded && txResult.user) {
    await syncLeaderboardAfterXpAward(txResult.user.id, txResult.user.xp, txResult.xpAdded, now);
  }

  const finalUser = txResult.user;
  return {
    awarded: txResult.awarded,
    xpAdded: txResult.xpAdded,
    reason: txResult.reason,
    progress: getLevelProgress(finalUser?.xp ?? 0),
    currentStreak: finalUser
      ? getActiveStreak(finalUser.currentStreak, finalUser.lastActiveDate, now, finalUser.timezone)
      : 0,
    longestStreak: finalUser?.longestStreak ?? 0,
    leveledUp: txResult.leveledUp,
    newBadges: txResult.newBadges,
  };
}

async function unlockEligibleBadgesInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  user: { currentStreak: number; longestStreak: number }
): Promise<string[]> {
  const [
    totalHldLessons,
    totalLldLessons,
    completedHldLessons,
    completedLldLessons,
    quizCorrectCount,
    boardReviewPassCount,
    parkingLotPassCount,
    refactorPassCount,
    existingUserBadges,
  ] = await Promise.all([
    tx.lesson.count({ where: { track: "HLD" } }),
    tx.lesson.count({ where: { track: "LLD" } }),
    tx.lessonProgress.count({ where: { userId, lesson: { track: "HLD" } } }),
    tx.lessonProgress.count({ where: { userId, lesson: { track: "LLD" } } }),
    tx.xpEvent.count({ where: { userId, sourceType: "QUIZ_CORRECT" } }),
    tx.xpEvent.count({ where: { userId, sourceType: "BOARD_REVIEW_PASS" } }),
    tx.drillAttempt.count({ where: { userId, passed: true, drill: { slug: "parking-lot" } } }),
    tx.xpEvent.count({ where: { userId, sourceType: "REFACTOR_PASS" } }),
    tx.userBadge.findMany({
      where: { userId },
      select: { badge: { select: { key: true } } },
    }),
  ]);

  const alreadyEarned = new Set(existingUserBadges.map((ub) => ub.badge.key));
  const newlyUnlockedKeys = evaluateEligibleBadges(
    {
      completedHldLessons,
      completedLldLessons,
      totalHldLessons,
      totalLldLessons,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      quizCorrectCount,
      passedBoardReview: boardReviewPassCount > 0,
      passedParkingLotDrill: parkingLotPassCount > 0,
      passedRefactorCount: refactorPassCount,
    },
    alreadyEarned
  );

  if (newlyUnlockedKeys.length === 0) return [];

  const badges = await tx.badge.findMany({
    where: { key: { in: newlyUnlockedKeys } },
    select: { id: true, key: true },
  });

  if (badges.length === 0) return [];

  await tx.userBadge.createMany({
    data: badges.map((b) => ({ userId, badgeId: b.id })),
    skipDuplicates: true,
  });

  return badges.map((b) => b.key);
}

/**
 * Marks a lesson completed for a user and awards one-time XP (+lesson.xpReward).
 */
export async function completeLesson(userId: string, track: "HLD" | "LLD", slug: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { track_slug: { track, slug } },
  });

  if (!lesson) {
    return null;
  }

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    update: {},
    create: { userId, lessonId: lesson.id },
  });

  const xpResult = await awardXpOnce({
    userId,
    sourceType: "LESSON_COMPLETE",
    sourceId: lesson.id,
    amount: lesson.xpReward,
  });

  return {
    lesson: {
      id: lesson.id,
      track: lesson.track,
      slug: lesson.slug,
      title: lesson.title,
      xpReward: lesson.xpReward,
    },
    ...xpResult,
  };
}

/**
 * Ticks off a ComposeCamp roadmap item and awards its XP the first time only.
 * Callers must validate itemId against the roadmap.
 */
export async function completeRoadmapItem(userId: string, itemId: string): Promise<AwardXpResult> {
  await prisma.roadmapProgress.upsert({
    where: { userId_itemId: { userId, itemId } },
    update: {},
    create: { userId, itemId },
  });

  return awardXpOnce({
    userId,
    sourceType: "ROADMAP_ITEM_COMPLETE",
    sourceId: itemId,
    amount: XP_REWARDS.ROADMAP_ITEM_COMPLETE,
  });
}

export async function uncompleteRoadmapItem(userId: string, itemId: string): Promise<void> {
  await prisma.roadmapProgress.deleteMany({ where: { userId, itemId } });
}

export async function getCompletedRoadmapItemIds(userId: string): Promise<string[]> {
  const rows = await prisma.roadmapProgress.findMany({
    where: { userId, itemId: { in: [...ROADMAP_ITEM_IDS] } },
    select: { itemId: true },
  });
  return rows.map((row) => row.itemId);
}

export async function getUserProgressSummary(userId: string) {
  const now = new Date();
  const [user, completedLessons, userBadges, totalLessons, completedRoadmapItems] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        xp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
        lastActiveDate: true,
        timezone: true,
      },
    }),
    prisma.lessonProgress.findMany({
      where: { userId },
      select: {
        completedAt: true,
        lesson: { select: { track: true, slug: true, title: true } },
      },
      orderBy: { completedAt: "desc" },
    }),
    prisma.userBadge.findMany({
      where: { userId },
      select: {
        earnedAt: true,
        badge: { select: { key: true, name: true, description: true, icon: true } },
      },
      orderBy: { earnedAt: "desc" },
    }),
    prisma.lesson.count(),
    getCompletedRoadmapItemIds(userId),
  ]);

  if (!user) return null;

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      timezone: user.timezone,
    },
    progress: getLevelProgress(user.xp),
    streak: {
      current: getActiveStreak(user.currentStreak, user.lastActiveDate, now, user.timezone),
      longest: user.longestStreak,
      lastActiveDate: user.lastActiveDate,
    },
    completedLessons: completedLessons.map((cl) => ({
      track: cl.lesson.track,
      slug: cl.lesson.slug,
      title: cl.lesson.title,
      completedAt: cl.completedAt.toISOString(),
    })),
    totalLessons,
    completedRoadmapItems,
    totalRoadmapItems: ROADMAP_ITEM_IDS.length,
    badges: userBadges.map((ub) => ({
      ...ub.badge,
      earnedAt: ub.earnedAt.toISOString(),
    })),
  };
}
