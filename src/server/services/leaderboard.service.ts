import { withRedis } from "@/lib/db/redis";

export const ALL_TIME_LEADERBOARD_KEY = "leaderboard:alltime";
const WEEKLY_TTL_SECONDS = 60 * 60 * 24 * 21; // 21 days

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
