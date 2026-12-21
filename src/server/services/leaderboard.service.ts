import { prisma } from "@/lib/db/prisma";
import { withRedis } from "@/lib/db/redis";

export const ALL_TIME_LEADERBOARD_KEY = "leaderboard:alltime";
const WEEKLY_TTL_SECONDS = 60 * 60 * 24 * 21; // 21 days

export type LeaderboardScope = "alltime" | "weekly";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  image: string | null;
  xp: number;
  level: number;
  currentStreak: number;
}

/**
 * Returns an ISO week key like "leaderboard:weekly:2026-W51" (UTC-based).
 */
export function getWeeklyLeaderboardKey(date: Date = new Date()): string {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  const weekStr = String(weekNo).padStart(2, "0");
  return `leaderboard:weekly:${utc.getUTCFullYear()}-W${weekStr}`;
}

/**
 * Syncs authoritative XP from Postgres into Redis sorted sets.
 * Never throws if Redis is down so core XP awards always succeed.
 */
export async function syncLeaderboardAfterXpAward(
  userId: string,
  authoritativeTotalXp: number,
  deltaXp: number,
  now: Date = new Date()
): Promise<void> {
  if (deltaXp <= 0) return;

  const weeklyKey = getWeeklyLeaderboardKey(now);

  await withRedis(async (redis) => {
    const pipeline = redis.multi();
    pipeline.zadd(ALL_TIME_LEADERBOARD_KEY, authoritativeTotalXp, userId);
    pipeline.zincrby(weeklyKey, deltaXp, userId);
    pipeline.expire(weeklyKey, WEEKLY_TTL_SECONDS);
    await pipeline.exec();
  });
}

/**
 * Fetches leaderboard entries from Redis sorted sets, falling back to Postgres
 * automatically if Redis is unavailable or empty.
 */
export async function getLeaderboard(
  scope: LeaderboardScope = "alltime",
  limit = 25
): Promise<{ source: "redis" | "postgres"; entries: LeaderboardEntry[] }> {
  const safeLimit = Math.max(1, Math.min(100, limit));
  const key = scope === "weekly" ? getWeeklyLeaderboardKey() : ALL_TIME_LEADERBOARD_KEY;

  const redisRows = await withRedis(async (redis) => {
    const raw = await redis.zrevrange(key, 0, safeLimit - 1, "WITHSCORES");
    if (!raw || raw.length === 0) return null;
    const pairs: Array<{ userId: string; score: number }> = [];
    for (let i = 0; i < raw.length; i += 2) {
      const userId = raw[i];
      const score = Number(raw[i + 1]);
      if (userId && Number.isFinite(score) && score > 0) {
        pairs.push({ userId, score });
      }
    }
    return pairs.length > 0 ? pairs : null;
  });

  if (redisRows && redisRows.length > 0) {
    const users = await prisma.user.findMany({
      where: { id: { in: redisRows.map((r) => r.userId) } },
      select: { id: true, name: true, email: true, image: true, level: true, currentStreak: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));

    const entries: LeaderboardEntry[] = [];
    let rank = 1;
    for (const row of redisRows) {
      const u = byId.get(row.userId);
      if (!u) continue;
      entries.push({
        rank: rank++,
        userId: u.id,
        name: u.name ?? u.email?.split("@")[0] ?? "DesignDojo Learner",
        image: u.image,
        xp: Math.round(row.score),
        level: u.level,
        currentStreak: u.currentStreak,
      });
    }
    if (entries.length > 0) {
      return { source: "redis", entries };
    }
  }

  // Postgres fallback
  if (scope === "weekly") {
    const weekAgo = new Date(Date.now() - 7 * 86_400_000);
    const grouped = await prisma.xpEvent.groupBy({
      by: ["userId"],
      where: { createdAt: { gte: weekAgo } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: safeLimit,
    });
    const users = await prisma.user.findMany({
      where: { id: { in: grouped.map((g) => g.userId) } },
      select: { id: true, name: true, email: true, image: true, level: true, currentStreak: true },
    });
    const byId = new Map(users.map((u) => [u.id, u]));
    return {
      source: "postgres",
      entries: grouped.map((g, idx) => {
        const u = byId.get(g.userId);
        return {
          rank: idx + 1,
          userId: g.userId,
          name: u?.name ?? u?.email?.split("@")[0] ?? "DesignDojo Learner",
          image: u?.image ?? null,
          xp: g._sum.amount ?? 0,
          level: u?.level ?? 1,
          currentStreak: u?.currentStreak ?? 0,
        };
      }),
    };
  }

  const users = await prisma.user.findMany({
    orderBy: [{ xp: "desc" }, { currentStreak: "desc" }],
    take: safeLimit,
    select: { id: true, name: true, email: true, image: true, xp: true, level: true, currentStreak: true },
  });

  return {
    source: "postgres",
    entries: users.map((u, idx) => ({
      rank: idx + 1,
      userId: u.id,
      name: u.name ?? u.email?.split("@")[0] ?? "DesignDojo Learner",
      image: u.image,
      xp: u.xp,
      level: u.level,
      currentStreak: u.currentStreak,
    })),
  };
}
