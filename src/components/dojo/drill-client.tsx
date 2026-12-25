"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import type { ClassDrillSeed } from "@/domain/dojo/drills-data";
import type { DrillGradeResult } from "@/domain/dojo/grading";

export function DrillClient({ drill }: { drill: ClassDrillSeed }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<(DrillGradeResult & { xpAwarded?: number }) | null>(null);

  function toggle(id: string) {
    if (result) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleGrade() {
    if (loading || selected.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/dojo/drill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: drill.slug, selectedIds: selected }),
      });
      if (res.ok) {
        setResult(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setSelected([]);
    setResult(null);
  }

  const itemById = new Map(result?.items.map((item) => [item.id, item]) ?? []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/designdojo/dojo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5e5851] hover:text-[#141413]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dojo
        </Link>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#c3f2d0] px-3 py-1 text-xs font-bold text-[#141413]">
          <Sparkles className="h-3.5 w-3.5" /> +{drill.xpReward} XP on pass (80%+)
        </span>
      </div>

      <div className="rounded-[20px] border border-[#141413]/15 bg-[#ffecdb] p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#141413] sm:text-3xl">
          {drill.title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#141413]/80">{drill.prompt}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {drill.candidates.map((c) => {
          const isSelected = selected.includes(c.id);
          const feedback = itemById.get(c.id);
          let style = isSelected
            ? "border-[#141413] bg-[#d0f2ff]"
            : "border-[#141413]/15 bg-white hover:bg-[#fff7f0]";

          if (feedback) {
            if (feedback.outcome === "hit") style = "border-green-700 bg-[#c3f2d0]";
            else if (feedback.outcome === "false_positive") style = "border-red-600 bg-red-50";
            else if (feedback.outcome === "missed") style = "border-amber-600 bg-amber-50";
            else style = "border-[#141413]/10 bg-white opacity-60";
          }

          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-colors ${style}`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-[#141413]">{c.name}</span>
                {feedback?.outcome === "hit" && <CheckCircle2 className="h-4 w-4 text-green-800" />}
                {feedback?.outcome === "false_positive" && <XCircle className="h-4 w-4 text-red-700" />}
              </div>
              <p className="text-xs leading-relaxed text-[#5e5851]">{c.hint}</p>
              {feedback && (
                <p className="mt-1 border-t border-[#141413]/10 pt-1.5 text-[11px] font-medium text-[#141413]">
                  {feedback.feedback}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {result && (
        <div
          className={`rounded-2xl border p-5 ${
            result.passed ? "border-green-700/30 bg-[#c3f2d0]" : "border-amber-600/30 bg-amber-50"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#141413]">
              Score: {result.score}% — {result.passed ? "Passed!" : "Keep trying"}
            </h2>
            {result.xpAwarded ? (
              <span className="rounded-full bg-[#141413] px-3 py-1 text-xs font-bold text-[#fff7f0]">
                +{result.xpAwarded} XP awarded
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-[#141413]/80">
            Hits: {result.hits} / {result.totalCorrectClasses} · Missed: {result.misses} ·
            Distractors picked: {result.falsePositives}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#5e5851]">
          {selected.length} class{selected.length === 1 ? "" : "es"} selected
        </span>
        <div className="flex gap-2">
          {result && (
            <button
              type="button"
              onClick={reset}
              className="dd-btn-pill inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold"
            >
              <RotateCcw className="h-4 w-4" /> Try again
            </button>
          )}
          {!result && (
            <button
              type="button"
              disabled={selected.length === 0 || loading}
              onClick={() => void handleGrade()}
              className="dd-btn-dark rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-45"
            >
              {loading ? "Grading…" : "Grade my design"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
