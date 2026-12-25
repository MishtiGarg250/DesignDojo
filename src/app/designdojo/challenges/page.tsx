import Link from "next/link";
import { ArrowRight, Clock3, Code2, Database, Server, Sparkles } from "lucide-react";

export const metadata = { title: "Coding Challenges" };

export default function ChallengesPage() {
  return (
    <div className="min-h-[70vh] bg-[#fff7f0]">
      <section className="border-b border-[#141413]/10 bg-[#c3f2d0]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#141413]/65">Practice · real code</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-[#141413] sm:text-6xl">Learn by fixing the things that break.</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#141413]/70 sm:text-lg">Work through realistic software challenges in a guided workspace. Read the brief, explore a multi-file codebase, and build your debugging instincts.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#141413]/55">Available now</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">Featured challenge</h2></div>
          <span className="hidden rounded-full border border-[#141413]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#141413]/65 sm:inline-flex">1 challenge</span>
        </div>

        <article className="overflow-hidden rounded-[22px] border border-[#141413]/15 bg-white shadow-[0_12px_36px_rgba(20,20,19,0.07)]">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-6 sm:p-9 lg:p-10">
              <div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-[#141413]/15 bg-[#ffecdb] px-3 py-1 text-xs font-bold">Backend</span><span className="rounded-full border border-[#141413]/15 bg-[#eed1ff] px-3 py-1 text-xs font-bold">Medium</span><span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141413]/55"><Clock3 className="h-3.5 w-3.5" /> 90 min</span></div>
              <h3 className="mt-5 text-3xl font-semibold tracking-[-0.035em]">Mini E-commerce Debugging Challenge</h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#141413]/65 sm:text-base">A small MERN application with a few carefully placed bugs. Trace the cart and order flows, find what goes wrong, and make the customer journey work again.</p>
              <div className="mt-6 flex flex-wrap gap-2">{["React", "Express", "MongoDB", "TypeScript"].map((tag) => <span key={tag} className="rounded-lg bg-[#fff7f0] px-2.5 py-1.5 font-mono text-[11px] text-[#141413]/70">{tag}</span>)}</div>
              <Link href="/designdojo/challenges/mini-ecommerce" className="dd-btn-dark mt-8 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold">Open challenge <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="flex min-h-[250px] flex-col justify-between border-t border-[#141413]/10 bg-[#ffecdb] p-6 sm:p-9 lg:border-l lg:border-t-0 lg:p-10">
              <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-[0.1em] text-[#141413]/55">Your workspace</span><Sparkles className="h-4 w-4 text-[#141413]/45" /></div>
              <div className="my-9 grid grid-cols-3 gap-2 sm:gap-3">
                <div className="rounded-xl border border-[#141413]/10 bg-white p-3 text-center sm:p-4"><Code2 className="mx-auto h-5 w-5" /><span className="mt-2 block text-[11px] font-semibold sm:text-xs">Client</span></div>
                <div className="rounded-xl border border-[#141413]/10 bg-white p-3 text-center sm:p-4"><Server className="mx-auto h-5 w-5" /><span className="mt-2 block text-[11px] font-semibold sm:text-xs">API</span></div>
                <div className="rounded-xl border border-[#141413]/10 bg-white p-3 text-center sm:p-4"><Database className="mx-auto h-5 w-5" /><span className="mt-2 block text-[11px] font-semibold sm:text-xs">Data</span></div>
              </div>
              <div className="flex items-center justify-between border-t border-[#141413]/10 pt-4 text-xs"><span className="font-medium text-[#141413]/55">Multi-file codebase</span><span className="font-semibold">6 files included</span></div>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
