"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GitFork, Loader2 } from "lucide-react";

export function ForkBoardButton({
  shareSlug,
  isAuthenticated,
}: {
  shareSlug: string;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleFork() {
    if (!isAuthenticated) {
      router.push(`/signin?redirect_url=/designdojo/board/share/${shareSlug}`);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/boards/share/${shareSlug}/fork`, { method: "POST" });
      const json = (await res.json()) as { data?: { id: string } };
      if (res.ok && json.data) {
        router.push(`/designdojo/board/${json.data.id}`);
        return;
      }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleFork()}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg hover:bg-accent-hover disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      Fork Board
    </button>
  );
}
