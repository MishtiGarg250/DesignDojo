"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Play, Sparkles, XCircle } from "lucide-react";

interface RefactorClientProps {
  slug: string;
  title: string;
  prompt: string;
  xpReward: number;
  starterCode: string;
}

interface EvalResponse {
  score: number;
  passed: boolean;
  results: Array<{ id: string; label: string; description: string; passed: boolean }>;
  runner: { engine: string; passed: boolean; output: string };
  xpAwarded: number;
}

export function RefactorClient({ slug, title, prompt, xpReward, starterCode }: RefactorClientProps) {
  const [code, setCode] = useState(starterCode);
  const [loading, setLoading] = useState(false);
  const [evalResult, setEvalResult] = useState<EvalResponse | null>(null);

  async function handleRun() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/dojo/refactor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, code }),
      });
      if (res.ok) {
        setEvalResult(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/designdojo/dojo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5e5851] hover:text-[#141413]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dojo
        </Link>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#d0f2ff] px-3 py-1 text-xs font-bold text-[#141413]">
          <Sparkles className="h-3.5 w-3.5" /> +{xpReward} XP on pass
        </span>
      </div>

      <div className="rounded-[20px] border border-[#141413]/15 bg-[#d0f2ff] p-6">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#141413]">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#141413]/80">{prompt}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="overflow-hidden rounded-[16px] border border-[#141413]/20 bg-[#1f1f1f] shadow-sm">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-[#fff7f0]/75">
            <span className="font-mono font-semibold">checkout.ts</span>
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#c3f2d0] px-3 py-1.5 text-xs font-bold text-[#141413] hover:bg-white disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {loading ? "Evaluating…" : "Run & Check Rubric"}
            </button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            aria-label="Refactor TypeScript code editor"
            className="h-[340px] w-full resize-none bg-[#1f1f1f] p-4 font-mono text-sm leading-relaxed text-[#fff7f0] focus:outline-none"
          />
        </div>

        <div className="space-y-4">
          <div className="rounded-[16px] border border-[#141413]/15 bg-white p-5">
            <h2 className="text-base font-bold text-[#141413]">Rubric &amp; Runner Output</h2>
            {!evalResult ? (
              <p className="mt-2 text-sm text-[#5e5851]">
                Refactor the code on the left and click <strong>Run &amp; Check Rubric</strong> to
                evaluate your design patterns and code runner output.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-sm font-bold ${
                    evalResult.passed
                      ? "border-green-700/30 bg-[#c3f2d0] text-[#141413]"
                      : "border-amber-600/30 bg-amber-50 text-amber-950"
                  }`}
                >
                  Score: {evalResult.score}% — {evalResult.passed ? "Passed!" : "Needs refinement"}
                  {evalResult.xpAwarded > 0 && ` (+${evalResult.xpAwarded} XP)`}
                </div>

                <ul className="space-y-2">
                  {evalResult.results.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-start gap-2 rounded-lg border border-[#141413]/10 bg-[#fff7f0]/60 p-2.5 text-xs"
                    >
                      {r.passed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      )}
                      <div>
                        <p className="font-bold text-[#141413]">{r.label}</p>
                        <p className="text-[#5e5851]">{r.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="rounded-lg border border-[#141413]/10 bg-[#1f1f1f] p-3 font-mono text-[11px] text-[#fff7f0]/85">
                  <p className="mb-1 text-[#c3f2d0]">engine: {evalResult.runner.engine}</p>
                  <p>{evalResult.runner.output}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
