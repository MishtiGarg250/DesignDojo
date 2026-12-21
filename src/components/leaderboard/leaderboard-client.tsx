"use client";

import { useState } from "react";
import { Flame, Sparkles, Trophy } from "lucide-react";
import type { LeaderboardEntry, LeaderboardScope } from "@/server/services/leaderboard.service";

interface LeaderboardClientProps {
  initialScope: LeaderboardScope;
  initialSource: "redis" | "postgres";
  initialEntries: LeaderboardEntry[];
}

export function LeaderboardClient({
  initialScope,
  initialSource,
  initialEntries,
}: LeaderboardClientProps) {
  const [scope, setScope] = useState<LeaderboardScope>(initialScope);
  const [source, setSource] = useState(initialSource);
  const [entries, setEntries] = useState<LeaderboardEntry[]>(initialEntries);
  const [loading, setLoading] = useState(false);

  async function switchScope(next: LeaderboardScope) {
    if (next === scope) return;
    setScope(next);
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?scope=${next}`);
      if (res.ok) {
        const data = (await res.json()) as {
          source: "redis" | "postgres";
          entries: LeaderboardEntry[];
        };
        setSource(data.source);
        setEntries(data.entries);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-10 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]/65">
            Community Rankings
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#141413]">
            XP Leaderboard
          </h1>
          <p className="text-sm text-[#5e5851]">
            Powered by Redis sorted sets with automatic PostgreSQL fallback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#141413]/15 bg-[#ffecdb] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#141413]">
            Source: {source}
          </span>
          <div className="flex rounded-full border border-[#141413]/20 bg-white p-1">
            {(["alltime", "weekly"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => void switchScope(tab)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors ${
                  scope === tab ? "bg-[#141413] text-[#fff7f0]" : "text-[#141413] hover:bg-[#ffecdb]"
                }`}
              >
                {tab === "alltime" ? "All-time" : "Weekly"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="overflow-hidden rounded-[20px] border border-[#141413]/15 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#5e5851]">Loading rankings…</div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="mx-auto mb-3 h-9 w-9 text-[#141413]/40" />
            <p className="font-semibold text-[#141413]">No rankings yet</p>
            <p className="mt-1 text-sm text-[#5e5851]">
              Complete a lesson, quiz, or drill to claim the #1 spot.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#141413]/10 bg-[#fff7f0] text-[11px] font-bold uppercase tracking-[0.08em] text-[#5e5851]">
              <tr>
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Learner</th>
                <th className="px-5 py-3">Level</th>
                <th className="px-5 py-3">Streak</th>
                <th className="px-5 py-3 text-right">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141413]/8">
              {entries.map((entry) => (
                <tr key={entry.userId} className="hover:bg-[#fff7f0]/60">
                  <td className="px-5 py-3.5 font-bold text-[#141413]">
                    {entry.rank <= 3 ? (
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                          entry.rank === 1
                            ? "bg-[#c3f2d0]"
                            : entry.rank === 2
                              ? "bg-[#d0f2ff]"
                              : "bg-[#eed1ff]"
                        }`}
                      >
                        {entry.rank}
                      </span>
                    ) : (
                      `#${entry.rank}`
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#141413]">{entry.name}</td>
                  <td className="px-5 py-3.5 text-[#5e5851]">Lv {entry.level}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700">
                      <Flame className="h-3.5 w-3.5" /> {entry.currentStreak}d
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-[#141413]">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" /> {entry.xp}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
