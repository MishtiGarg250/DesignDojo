import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, HelpCircle, Layers } from "lucide-react";
import { QUIZ_QUESTIONS } from "@/domain/dojo/quiz-data";
import { CLASS_DRILLS } from "@/domain/dojo/drills-data";

export const metadata: Metadata = {
  title: "LLD Dojo",
  description: "Practice system design with pattern-spotting quizzes, class-design drills, and refactor challenges.",
};

const DOJO_MODES = [
  {
    eyebrow: "QUIZ · 32 QUESTIONS",
    title: "Pattern-Spotting Quiz",
    description:
      "Test your instincts across HLD tradeoffs and LLD design patterns (Strategy, Observer, Factory, SOLID) with instant explanations.",
    href: "/designdojo/dojo/quiz",
    action: "Start quiz",
    bg: "bg-[#eed1ff]",
    xp: "+10 XP / question",
    icon: HelpCircle,
    count: `${QUIZ_QUESTIONS.length} scenarios`,
  },
  {
    eyebrow: "DRILL · CLASS DESIGN",
    title: "Parking Lot Class Drill",
    description:
      "Pick the right domain classes for a multi-floor Parking Lot system, avoid distractors, and pass the 80% grading rubric.",
    href: "/designdojo/dojo/drill",
    action: "Launch drill",
    bg: "bg-[#c3f2d0]",
    xp: "+30 XP on pass",
    icon: Layers,
    count: `${CLASS_DRILLS.length} interactive drill`,
  },
  {
    eyebrow: "CHALLENGE · REFACTOR",
    title: "Code Refactor Challenges",
    description:
      "Refactor rigid legacy code into clean Strategy & DIP-compliant TypeScript with automated rubric checks and runner feedback.",
    href: "/designdojo/dojo/refactor",
    action: "Open workspace",
    bg: "bg-[#d0f2ff]",
    xp: "+50 XP on pass",
    icon: Code2,
    count: "Phase 4 live",
  },
];

export default function DojoPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-5 py-10 sm:px-8 sm:py-12">
      <header className="max-w-2xl space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]/65">
          Practice Arena
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#141413] sm:text-4xl">
          Welcome to the LLD &amp; HLD Dojo
        </h1>
        <p className="text-[15px] leading-relaxed text-[#5e5851]">
          Short, practical drills that build real interview muscle memory. Earn XP, keep your daily
          streak alive, and climb the leaderboard.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        {DOJO_MODES.map(({ eyebrow, title, description, href, action, bg, xp, icon: Icon, count }) => (
          <Link
            key={href}
            href={href}
            className={`group flex min-h-[280px] flex-col justify-between rounded-[20px] p-6 transition-transform hover:-translate-y-1 ${bg}`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#141413]/65">
                  {eyebrow}
                </span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#141413]/15 bg-white/75 text-[#141413]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <h2 className="mt-5 text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#141413]">
                {title}
              </h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#141413]/75">{description}</p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#141413]/12 pt-4">
              <div>
                <p className="text-[11px] font-bold text-[#141413]">{xp}</p>
                <p className="text-[11px] text-[#141413]/60">{count}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141413]">
                {action}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
