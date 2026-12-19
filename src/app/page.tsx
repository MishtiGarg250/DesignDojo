import Link from "next/link";
import { ArrowRight, BookOpen, Network, Swords, Trophy } from "lucide-react";

const WORKSPACES = [
  {
    eyebrow: "01 · LEARN",
    title: "Build your foundations",
    description: "Explore the ideas behind reliable, scalable systems with focused HLD and LLD lessons.",
    href: "/learn",
    action: "Browse lessons",
    icon: BookOpen,
    tone: "workspace-warm",
  },
  {
    eyebrow: "02 · DESIGN",
    title: "Make the system visible",
    description: "Turn requirements into architecture with a flexible canvas, templates, and design reviews.",
    href: "/board",
    action: "Open your boards",
    icon: Network,
    tone: "workspace-neutral",
  },
  {
    eyebrow: "03 · PRACTICE",
    title: "Put your thinking to work",
    description: "Sharpen design patterns and object-oriented thinking through short, practical drills.",
    href: "/dojo",
    action: "Explore drills",
    icon: Swords,
    tone: "workspace-green",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 py-8 sm:py-12">
      <section className="home-intro grid gap-8 overflow-hidden rounded-3xl border border-border sm:grid-cols-[1fr_250px] sm:items-center">
        <div className="relative z-10 max-w-2xl px-6 py-10 sm:px-10 sm:py-14">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-orange-200/75">
            DesignDojo · Learn by doing
          </p>
          <h1 className="max-w-xl text-4xl font-medium leading-[1.08] tracking-tight text-fg sm:text-5xl">
            Get better at designing systems.
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-fg-muted sm:text-base">
            A practical space to learn the concepts, sketch your ideas, and build confidence through practice.
          </p>
          <Link href="/learn" className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#d77c59] px-4 py-2.5 text-sm font-semibold text-[#160d0a] transition-colors hover:bg-[#e28c69]">
            Explore lessons <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div aria-hidden="true" className="architecture-mark hidden h-full min-h-64 items-center justify-center border-l border-white/10 sm:flex">
          <div className="relative h-44 w-44">
            <span className="architecture-node node-top">API</span>
            <span className="architecture-node node-left">DB</span>
            <span className="architecture-node node-right">CACHE</span>
            <span className="architecture-node node-bottom">QUEUE</span>
            <span className="architecture-core"><Network className="h-6 w-6" /></span>
            <i className="architecture-line line-v" /><i className="architecture-line line-h" />
            <i className="architecture-line line-d1" /><i className="architecture-line line-d2" />
          </div>
        </div>
      </section>

      <section aria-labelledby="workspace-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-fg-muted">Your workspace</p>
            <h2 id="workspace-heading" className="mt-1 text-xl font-medium tracking-tight text-fg">Choose where to begin</h2>
          </div>
          <Link href="/progress" className="hidden items-center gap-1 text-sm text-fg-muted transition-colors hover:text-fg sm:inline-flex">
            <Trophy className="h-4 w-4" aria-hidden="true" /> View progress <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {WORKSPACES.map(({ eyebrow, title, description, href, action, icon: Icon, tone }) => (
            <Link key={href} href={href} className={`workspace-card ${tone} group flex min-h-64 flex-col rounded-2xl border border-border p-5 transition-transform hover:-translate-y-1`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.16em] text-fg-muted">{eyebrow}</span>
                <Icon className="h-[18px] w-[18px] text-fg-muted transition-colors group-hover:text-fg" aria-hidden="true" />
              </div>
              <div className="mt-auto pt-10">
                <h3 className="text-lg font-medium tracking-tight text-fg">{title}</h3>
                <p className="mt-2 min-h-[4.5rem] text-sm leading-6 text-fg-muted">{description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-fg">
                  {action} <ArrowRight className="h-4 w-4 text-accent transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="sm:hidden">
        <Link href="/progress" className="inline-flex items-center gap-2 text-sm text-fg-muted"><Trophy className="h-4 w-4" aria-hidden="true" /> View your progress <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
