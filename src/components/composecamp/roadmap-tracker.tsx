"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import {
  ANDROID_ROADMAP,
  ROADMAP_ITEM_IDS,
  getResourceKind,
  type RoadmapItem,
} from "@/domain/roadmap/android";
import { XP_REWARDS } from "@/domain/gamification/xp";

interface RoadmapTrackerProps {
  initialCompletedIds: string[];
  isAuthenticated: boolean;
}

const TOTAL = ROADMAP_ITEM_IDS.length;

export function RoadmapTracker({ initialCompletedIds, isAuthenticated }: RoadmapTrackerProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState<ReadonlySet<string>>(() => new Set(initialCompletedIds));
  const [saving, setSaving] = useState<ReadonlySet<string>>(() => new Set());
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const percent = Math.round((completed.size / TOTAL) * 100);

  async function toggle(item: RoadmapItem) {
    if (saving.has(item.id)) return;
    const wasDone = completed.has(item.id);
    const setDone = (done: boolean) => setCompleted((prev) => withMember(prev, item.id, done));

    setError(null);
    setDone(!wasDone);
    setSaving((prev) => withMember(prev, item.id, true));
    try {
      const res = await fetch(`/api/roadmap/${item.id}/complete`, { method: wasDone ? "DELETE" : "POST" });
      const json = (await res.json()) as { data?: { xpAdded?: number }; error?: string };
      if (!res.ok || !json.data) throw new Error(json.error);
      const xp = json.data.xpAdded ? ` +${json.data.xpAdded} XP` : "";
      setMessage(wasDone ? `${item.title} marked as not done.` : `${item.title} done.${xp}`);
      router.refresh();
    } catch {
      setDone(wasDone);
      setError(`Could not save "${item.title}". Check your connection and try again.`);
    } finally {
      setSaving((prev) => withMember(prev, item.id, false));
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr] lg:items-start lg:gap-12">
      <aside className="rounded-[20px] border border-[#141413]/15 bg-white p-6 lg:sticky lg:top-[100px]">
        {isAuthenticated ? (
          <>
            <p className="text-sm font-semibold text-[#5e5851]">Your progress</p>
            <p className="mt-1 text-4xl font-semibold tracking-[-0.03em] tabular-nums text-[#141413]">
              {completed.size}
              <span className="text-xl text-[#5e5851]"> / {TOTAL}</span>
            </p>
            <div
              role="progressbar"
              aria-label="Roadmap steps completed"
              aria-valuenow={completed.size}
              aria-valuemin={0}
              aria-valuemax={TOTAL}
              className="mt-4 h-3 overflow-hidden rounded-full border border-[#141413] bg-white"
            >
              <div className="h-full bg-[#8fe3ab] transition-[width] duration-300" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#5e5851]">
              Each step earns {XP_REWARDS.ROADMAP_ITEM_COMPLETE} XP the first time you tick it.
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold tracking-[-0.01em] text-[#141413]">Keep track of where you are</p>
            <p className="mt-2 text-sm leading-relaxed text-[#5e5851]">
              Every link is open to everyone. Sign in to tick off steps and earn{" "}
              {XP_REWARDS.ROADMAP_ITEM_COMPLETE} XP for each one.
            </p>
            <Link
              href="/signin?redirect_url=/composecamp"
              className="dd-btn-dark mt-5 inline-flex w-full items-center justify-center rounded-[10px] px-4 py-2.5 text-sm font-semibold"
            >
              Sign in to track progress
            </Link>
          </>
        )}
        <p role="status" className="sr-only">
          {message}
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
      </aside>

      <ol className="space-y-4">
        {ANDROID_ROADMAP.map((module, index) => {
          const done = module.items.filter((item) => completed.has(item.id)).length;
          const allDone = done === module.items.length;
          return (
            <li key={module.id} id={module.id} className="scroll-mt-24 rounded-[20px] border border-[#141413]/15 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#141413] text-sm font-bold tabular-nums text-[#141413] ${
                    allDone ? "bg-[#c3f2d0]" : "bg-[#d0f2ff]"
                  }`}
                >
                  {index + 1}
                </span>
                <h3 className="flex-1 text-lg font-semibold leading-snug tracking-[-0.01em] text-[#141413]">
                  {module.title}
                </h3>
                {isAuthenticated && (
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-[#5e5851]">
                    {done}/{module.items.length}
                    <span className="sr-only"> done</span>
                  </span>
                )}
              </div>

              <ul className="mt-4 divide-y divide-[#141413]/10">
                {module.items.map((item) => {
                  const isDone = completed.has(item.id);
                  return (
                    <li key={item.id} className="flex items-center gap-3">
                      {isAuthenticated && (
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={`${item.title} done`}
                          aria-busy={saving.has(item.id)}
                          onClick={() => void toggle(item)}
                          className="-ml-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
                        >
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-[7px] border border-[#141413] transition-colors ${
                              isDone ? "bg-[#8fe3ab]" : "bg-white hover:bg-[#ffecdb]"
                            }`}
                          >
                            {isDone && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                          </span>
                        </button>
                      )}
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-[48px] min-w-0 flex-1 items-center justify-between gap-3 py-2.5 text-[15px] font-medium text-[#141413]"
                      >
                        <span className="underline-offset-4 group-hover:underline">{item.title}</span>
                        <span className="flex shrink-0 items-center gap-1 text-[13px] text-[#5e5851]">
                          {getResourceKind(item.url)}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function withMember(set: ReadonlySet<string>, id: string, present: boolean): ReadonlySet<string> {
  const next = new Set(set);
  if (present) next.add(id);
  else next.delete(id);
  return next;
}
