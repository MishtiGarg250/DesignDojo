import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Boxes,
  CheckCircle2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Network,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";

const MARQUEE_TILES = [
  {
    type: "metric",
    value: "40+",
    label: "HLD & LLD lessons",
    bg: "bg-[#c3f2d0]",
  },
  {
    type: "quote",
    text: "“The interactive board made caching, queues, and sharding finally click for my interviews.”",
    author: "SWE Candidate · L5 Offer",
    bg: "bg-white",
  },
  {
    type: "badge",
    title: "Consistent Hashing",
    subtitle: "Distributed Systems",
    bg: "bg-[#d0f2ff]",
  },
  {
    type: "metric",
    value: "100%",
    label: "Hands-on practice",
    bg: "bg-[#eed1ff]",
  },
  {
    type: "quote",
    text: "“Short LLD drills + real design reviews beat reading 400-page textbooks.”",
    author: "Backend Engineer",
    bg: "bg-[#fffcfa]",
  },
  {
    type: "badge",
    title: "Rate Limiter",
    subtitle: "Token Bucket & Redis",
    bg: "bg-[#ffecdb]",
  },
  {
    type: "metric",
    value: "XP",
    label: "Streaks & Leaderboard",
    bg: "bg-[#ffcadf]",
  },
];

const METHOD_CARDS = [
  {
    eyebrow: "01 · FOUNDATIONS",
    title: "Learn HLD & LLD without the fluff",
    description:
      "Digestible, structured lessons covering load balancers, sharding, SOLID principles, and classic design patterns.",
    bg: "bg-[#eed1ff]",
    span: "lg:col-span-2",
    href: "/designdojo/learn",
    icon: BookOpen,
  },
  {
    eyebrow: "02 · ARCHITECTURE",
    title: "Sketch real systems on the canvas",
    description:
      "Drag API gateways, databases, caches, and queues onto an interactive board and get instant design review feedback.",
    bg: "bg-[#c3f2d0]",
    span: "lg:col-span-2",
    href: "/designdojo/board",
    icon: Network,
  },
  {
    eyebrow: "03 · PRACTICE",
    title: "Drill until it feels natural",
    description:
      "Short class-design drills and scenario quizzes that train interview instincts instead of rote memorization.",
    bg: "bg-[#ffecdb]",
    span: "lg:col-span-2",
    href: "/designdojo/dojo",
    icon: Swords,
  },
  {
    eyebrow: "04 · GAMIFICATION",
    title: "Earn XP, keep your streak alive, and track every milestone",
    description:
      "Complete lessons, pass board reviews, and solve LLD challenges to level up, unlock badges, and climb the community leaderboard.",
    bg: "bg-[#d0f2ff]",
    span: "lg:col-span-3",
    href: "/progress",
    icon: Trophy,
  },
  {
    eyebrow: "05 · SHARE & FORK",
    title: "Share architecture diagrams and learn from peers",
    description:
      "Generate a shareable link for any HLD board, inspect community architectures, and fork templates to iterate on your own designs.",
    bg: "bg-[#ffcadf]",
    span: "lg:col-span-3",
    href: "/designdojo/board",
    icon: GitBranch,
  },
];

const WORKFLOW_STEPS = [
  { label: "Learn", icon: BookOpen },
  { label: "Sketch", icon: Layers },
  { label: "Review", icon: CheckCircle2 },
  { label: "Master", icon: Sparkles },
];

export default function HomePage() {
  return (
    <div className="w-full overflow-x-clip">
      {/* 1. HERO SECTION — Warm Peach (#ffecdb) */}
      <section className="relative bg-[#ffecdb] pb-16 pt-8 sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]/70 sm:text-xs">
            DesignDojo · High-Level &amp; Low-Level Design
          </p>

          <h1 className="mx-auto max-w-3xl text-[42px] font-medium leading-[1.22] tracking-[-0.025em] text-[#141413] sm:text-[62px] sm:leading-[1.18]">
            Learn to design systems that{" "}
            <span className="dd-mark dd-mark-lavender">actually</span>{" "}
            <span className="dd-mark dd-mark-sky">scale</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base font-medium leading-[1.55] text-[#141413]/75 sm:text-lg">
            An interactive studio to learn the concepts, draw real architecture boards, and drill
            interview patterns—all in one calm, focused workspace.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#method"
              className="dd-btn-gradient inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold sm:w-auto"
            >
              Learn more <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              href="/designdojo/board"
              className="dd-btn-dark inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold sm:w-auto"
            >
              Open HLD Board <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Editorial Workflow Illustration */}
          <div className="mt-10 rounded-2xl border border-[#141413]/15 bg-[#fff7f0]/65 px-5 py-6 sm:mt-12 sm:px-8 sm:py-7">
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-0">
              <div className="flex items-center gap-2 rounded-xl border border-[#141413] bg-white px-4 py-2.5 text-sm font-semibold text-[#141413] shadow-sm">
                <Boxes className="h-4 w-4" aria-hidden="true" />
                System Prompt
              </div>

              <div className="hidden h-[1.5px] w-10 bg-[#141413]/35 sm:block" />

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#141413] bg-[#d0f2ff] font-bold text-[#141413] shadow-sm">
                DD
              </div>

              <div className="hidden h-[1.5px] w-10 bg-[#141413]/35 sm:block" />

              <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-4">
                {WORKFLOW_STEPS.map(({ label, icon: Icon }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-[#141413]/20 bg-white px-4 py-3 shadow-[0_0_0_4px_rgba(238,209,255,0.45)]"
                  >
                    <Icon className="h-4 w-4 text-[#141413]" aria-hidden="true" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413]/80">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wave Divider: Peach -> Cream */}
      <div className="bg-[#ffecdb]">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-14"
        >
          <path
            d="M0,20 C260,72 520,-12 820,28 C1100,66 1300,12 1440,26 L1440,60 L0,60 Z"
            fill="#fff7f0"
          />
        </svg>
      </div>

      {/* 2. SOCIAL PROOF / CONCEPTS MARQUEE — Soft Cream (#fff7f0) */}
      <section className="bg-[#fff7f0] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]/65">
            What you&apos;ll master
          </p>
          <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#141413]">
            Built for engineers &amp; interview prep
          </h2>
        </div>

        <div className="dd-marquee-mask mt-12 overflow-hidden py-3">
          <div className="dd-marquee-track gap-4">
            {[...MARQUEE_TILES, ...MARQUEE_TILES].map((tile, idx) => (
              <div
                key={`${tile.type}-${idx}`}
                className={`dd-tile flex min-h-[112px] w-[260px] shrink-0 flex-col justify-between p-5 ${tile.bg}`}
              >
                {tile.type === "metric" && (
                  <>
                    <span className="text-3xl font-bold tracking-[-0.03em] text-[#141413]">
                      {tile.value}
                    </span>
                    <span className="text-sm font-medium text-[#141413]/75">{tile.label}</span>
                  </>
                )}
                {tile.type === "quote" && (
                  <>
                    <p className="text-[13px] font-medium leading-relaxed text-[#141413]/85">
                      {tile.text}
                    </p>
                    <span className="mt-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#141413]/55">
                      {tile.author}
                    </span>
                  </>
                )}
                {tile.type === "badge" && (
                  <>
                    <span className="inline-flex w-fit rounded-full border border-[#141413]/15 bg-white/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#141413]/70">
                      Topic
                    </span>
                    <div>
                      <p className="text-base font-bold tracking-[-0.01em] text-[#141413]">
                        {tile.title}
                      </p>
                      <p className="text-xs text-[#141413]/65">{tile.subtitle}</p>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/leaderboard"
            className="dd-btn-dark inline-flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
          >
            View community leaderboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Wave Divider: Cream -> Ivory */}
      <div className="bg-[#fff7f0]">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-14"
        >
          <path
            d="M0,34 C300,-8 620,66 960,22 C1180,-4 1340,34 1440,18 L1440,60 L0,60 Z"
            fill="#fffffb"
          />
        </svg>
      </div>

      {/* 3. ASYMMETRIC METHOD GRID — Warm Ivory (#fffffb) */}
      <section id="method" className="bg-[#fffffb] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]/65">
              The DesignDojo Method
            </p>
            <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#141413]">
              How you build real intuition
            </h2>
            <p className="mt-4 text-[17px] leading-[1.5] text-[#141413]/72">
              Move from abstract theory to confident system design through a repeatable loop of
              learning, sketching, and hands-on drills.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {METHOD_CARDS.map(({ eyebrow, title, description, bg, span, href, icon: Icon }) => (
              <Link
                key={title}
                href={href}
                className={`group flex min-h-[250px] flex-col justify-between rounded-[20px] p-7 transition-transform hover:-translate-y-1 ${bg} ${span}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#141413]/65">
                    {eyebrow}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#141413]/15 bg-white/70 text-[#141413]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-10">
                  <h3 className="text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#141413]">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.5] text-[#141413]/75">{description}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/designdojo/learn"
              className="dd-btn-pill inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
            >
              See the full curriculum <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Wave Divider: Ivory -> Mint */}
      <div className="bg-[#fffffb]">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="block h-10 w-full sm:h-14"
        >
          <path
            d="M0,18 C280,68 620,-10 920,34 C1160,68 1340,12 1440,24 L1440,60 L0,60 Z"
            fill="#c3f2d0"
          />
        </svg>
      </div>

      {/* 4. INTERACTIVE BOARD SPLIT — Pastel Mint (#c3f2d0) */}
      <section className="bg-[#c3f2d0] py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
          {/* Layered Browser-Frame Architecture Deck */}
          <div className="relative mx-auto w-full max-w-lg pb-6">
            <div className="dd-frame-shadow overflow-hidden rounded-[12px] border border-[#141413]/20 bg-white">
              <div className="flex items-center gap-1.5 border-b border-[#141413]/10 bg-[#f1eeea] px-3.5 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff9f96]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffd27d]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#8be0a4]" />
                <span className="ml-2 text-[11px] font-medium text-[#141413]/55">
                  board.designdojo.dev / url-shortener
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 p-6">
                <div className="flex flex-col items-center gap-2 rounded-xl border border-[#141413]/15 bg-[#ffecdb] p-4 text-center">
                  <Cpu className="h-5 w-5 text-[#141413]" />
                  <span className="text-xs font-bold text-[#141413]">API Gateway</span>
                </div>
                <div className="flex flex-col items-center gap-2 rounded-xl border border-[#141413]/15 bg-[#d0f2ff] p-4 text-center">
                  <Layers className="h-5 w-5 text-[#141413]" />
                  <span className="text-xs font-bold text-[#141413]">Redis Cache</span>
                </div>
                <div className="flex flex-col items-center gap-2 rounded-xl border border-[#141413]/15 bg-[#eed1ff] p-4 text-center">
                  <Database className="h-5 w-5 text-[#141413]" />
                  <span className="text-xs font-bold text-[#141413]">Sharded DB</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#141413]/90 px-4 py-2.5 text-xs text-[#fff7f0]">
                <span className="font-semibold">Automated Design Review</span>
                <span className="rounded-full bg-[#c3f2d0] px-2 py-0.5 text-[10px] font-bold text-[#141413]">
                  Passed · +40 XP
                </span>
              </div>
            </div>
          </div>

          {/* Right Column Copy */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#141413]/70">
              Interactive HLD Board
            </p>
            <h2 className="mt-2.5 text-[clamp(2rem,3.2vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#141413]">
              Stop just reading—start{" "}
              <span className="dd-mark dd-mark-white">drawing</span> your architecture
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#141413]/75">
              Start from battle-tested templates like URL Shortener, Rate Limiter, or Chat Service.
              Connect services, annotate trade-offs, and get instant structural feedback.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/designdojo/board"
                className="dd-btn-dark inline-flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
              >
                Launch my free board <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
