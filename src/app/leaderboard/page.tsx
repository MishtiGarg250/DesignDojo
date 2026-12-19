import type { Metadata } from "next";
import { Trophy } from "lucide-react";

export const metadata: Metadata = {
  title: "Leaderboard",
};

export default function LeaderboardPlaceholderPage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
      <Trophy className="mx-auto mb-3 h-10 w-10 text-accent" aria-hidden="true" />
      <h1 className="text-2xl font-bold text-fg">Leaderboard</h1>
      <p className="mt-2 text-sm text-fg-muted">
        Coming in <strong>Phase 3</strong>: Redis-backed all-time and weekly XP rankings with
        automatic Postgres fallback.
      </p>
    </div>
  );
}
