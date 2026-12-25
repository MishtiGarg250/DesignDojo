"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import type { QuizQuestionSeed } from "@/domain/dojo/quiz-data";

interface FeedbackState {
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
  xpAwarded: number;
}

export function QuizClient({ questions }: { questions: QuizQuestionSeed[] }) {
  const [filter, setFilter] = useState<"ALL" | "LLD" | "HLD">("ALL");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [totalXp, setTotalXp] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const filtered = filter === "ALL" ? questions : questions.filter((q) => q.track === filter);
  const current = filtered[index] ?? filtered[0];

  function switchFilter(next: "ALL" | "LLD" | "HLD") {
    setFilter(next);
    setIndex(0);
    setSelected(null);
    setFeedback(null);
  }

  async function handleSubmit() {
    if (selected === null || !current || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/dojo/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: current.slug, selectedIndex: selected }),
      });
      if (res.ok) {
        const data = (await res.json()) as FeedbackState;
        setFeedback(data);
        if (data.isCorrect) setCorrectCount((c) => c + 1);
        if (data.xpAwarded > 0) setTotalXp((x) => x + data.xpAwarded);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleNext() {
    setIndex((prev) => (prev + 1) % filtered.length);
    setSelected(null);
    setFeedback(null);
  }

  if (!current) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/designdojo/dojo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5e5851] hover:text-[#141413]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dojo
        </Link>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#141413]/15 bg-[#c3f2d0] px-3 py-1 text-xs font-bold text-[#141413]">
            <Sparkles className="h-3.5 w-3.5" /> {totalXp} XP earned
          </span>
          <span className="rounded-full border border-[#141413]/15 bg-white px-3 py-1 text-xs font-semibold text-[#141413]">
            {correctCount} correct
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(["ALL", "LLD", "HLD"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => switchFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === tab
                  ? "bg-[#141413] text-[#fff7f0]"
                  : "border border-[#141413]/20 bg-white text-[#141413] hover:bg-[#ffecdb]"
              }`}
            >
              {tab === "ALL" ? `All (${questions.length})` : tab}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-[#5e5851]">
          Question {index + 1} of {filtered.length}
        </span>
      </div>

      <div className="rounded-[20px] border border-[#141413]/15 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center gap-2">
          <span className="rounded-full bg-[#eed1ff] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#141413]">
            {current.track}
          </span>
          <span className="rounded-full bg-[#d0f2ff] px-2.5 py-0.5 text-[11px] font-bold text-[#141413]">
            {current.category}
          </span>
          <span className="ml-auto text-xs font-semibold text-[#5e5851]">
            +{current.xpReward} XP
          </span>
        </div>

        <h1 className="text-lg font-semibold leading-snug text-[#141413] sm:text-xl">
          {current.scenario}
        </h1>

        <div className="mt-6 space-y-2.5">
          {current.options.map((opt, i) => {
            const isSelected = selected === i;
            let style = "border-[#141413]/15 bg-[#fff7f0]/60 hover:bg-[#ffecdb]";
            if (feedback) {
              if (i === feedback.correctIndex) {
                style = "border-green-700 bg-[#c3f2d0] text-[#141413]";
              } else if (isSelected && !feedback.isCorrect) {
                style = "border-red-600 bg-red-50 text-red-900";
              } else {
                style = "border-[#141413]/10 bg-white opacity-60";
              }
            } else if (isSelected) {
              style = "border-[#141413] bg-[#d0f2ff] text-[#141413]";
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => setSelected(i)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${style}`}
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#141413]/25 bg-white text-xs font-bold text-[#141413]">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`mt-5 rounded-xl border p-4 text-sm ${
              feedback.isCorrect
                ? "border-green-700/30 bg-[#c3f2d0]/55 text-[#141413]"
                : "border-red-500/30 bg-red-50 text-red-950"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {feedback.isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-green-800" /> Correct!
                  {feedback.xpAwarded > 0 && <span>+{feedback.xpAwarded} XP</span>}
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-red-700" /> Not quite
                </>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed">{feedback.explanation}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          {!feedback ? (
            <button
              type="button"
              disabled={selected === null || loading}
              onClick={() => void handleSubmit()}
              className="dd-btn-dark rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-45"
            >
              {loading ? "Checking…" : "Check answer"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="dd-btn-dark inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Next question <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
