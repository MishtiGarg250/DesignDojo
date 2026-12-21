import { NextRequest, NextResponse } from "next/server";
import { getLeaderboard, type LeaderboardScope } from "@/server/services/leaderboard.service";

export async function GET(req: NextRequest) {
  try {
    const rawScope = req.nextUrl.searchParams.get("scope");
    const scope: LeaderboardScope = rawScope === "weekly" ? "weekly" : "alltime";
    const limitParam = Number(req.nextUrl.searchParams.get("limit") ?? "25");
    const limit = Number.isFinite(limitParam) ? limitParam : 25;

    const data = await getLeaderboard(scope, limit);
    return NextResponse.json({ scope, ...data });
  } catch (err) {
    console.error("GET /api/leaderboard error:", err);
    return NextResponse.json({ error: "Failed to load leaderboard" }, { status: 500 });
  }
}
