import type { Metadata } from "next";
import { getLeaderboard } from "@/server/services/leaderboard.service";
import { LeaderboardClient } from "@/components/leaderboard/leaderboard-client";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Redis-backed all-time and weekly XP rankings with automatic Postgres fallback.",
};

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  let source: "redis" | "postgres" = "postgres";
  let entries: Awaited<ReturnType<typeof getLeaderboard>>["entries"] = [];
  try {
    const data = await getLeaderboard("alltime", 25);
    source = data.source;
    entries = data.entries;
  } catch {
    entries = [];
  }

  return (
    <LeaderboardClient initialScope="alltime" initialSource={source} initialEntries={entries} />
  );
}
