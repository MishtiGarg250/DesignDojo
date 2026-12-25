"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";

interface CompleteLessonButtonProps {
  track: "hld" | "lld";
  slug: string;
  xpReward: number;
  initialCompleted: boolean;
  isAuthenticated: boolean;
}

export function CompleteLessonButton({
  track,
  slug,
  xpReward,
  initialCompleted,
  isAuthenticated,
}: CompleteLessonButtonProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-semibold text-fg">Ready to claim +{xpReward} XP?</p>
          <p className="text-sm text-fg-muted">Sign in to mark this lesson complete and track your streak.</p>
        </div>
        <Link
          href={`/signin?redirect_url=/designdojo/learn/${track}/${slug}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
        >
          Sign in to Complete
        </Link>
      </div>
    );
  }

  async function handleComplete() {
    setLoading(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch(`/api/lessons/${track}/${slug}/complete`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        data?: {
          awarded: boolean;
          xpAdded: number;
          leveledUp: boolean;
          progress: { level: number; xp: number };
        };
        error?: string;
      };

      if (!res.ok || !json.data) {
        setError(json.error ?? "Failed to mark lesson complete.");
        return;
      }

      setCompleted(true);
      if (json.data.awarded) {
        const levelMsg = json.data.leveledUp ? ` Level up → Lv ${json.data.progress.level}!` : "";
        setFeedback(`+${json.data.xpAdded} XP earned! Total: ${json.data.progress.xp} XP.${levelMsg}`);
      } else {
        setFeedback("Already completed — XP can only be earned once per lesson.");
      }
      router.refresh();
    } catch {
      setError("Network error while completing lesson.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-2 font-semibold text-fg">
            {completed ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                Lesson Completed
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
                Complete this lesson for +{xpReward} XP
              </>
            )}
          </p>
          <p className="text-sm text-fg-muted">
            {completed
              ? "Nice work! XP is awarded once per lesson."
              : "XP is verified and awarded once on the server."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleComplete()}
          disabled={loading}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
            completed
              ? "border border-border bg-surface-muted text-fg hover:bg-border/60"
              : "bg-accent text-accent-fg hover:bg-accent-hover"
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : completed ? (
            "Completed"
          ) : (
            `Mark Complete (+${xpReward} XP)`
          )}
        </button>
      </div>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm font-medium text-fg"
        >
          {feedback}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
