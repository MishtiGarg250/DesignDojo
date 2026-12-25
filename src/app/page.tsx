import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Database, Layers, Network, Server } from "lucide-react";
import { PixelPerfectLogo } from "@/components/brand/pixel-perfect-logo";
import { WaveDivider } from "@/components/layout/wave-divider";
import { ANDROID_ROADMAP, ROADMAP_ITEM_IDS } from "@/domain/roadmap/android";

const HEADING = "text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]";
const CARD =
  "group flex min-h-[300px] flex-col justify-between rounded-[20px] p-7 transition-transform hover:-translate-y-1";

const BOARD_NODES = [
  { label: "Load balancer", icon: Network, bg: "bg-[#ffecdb]" },
  { label: "App servers", icon: Server, bg: "bg-[#d0f2ff]" },
  { label: "Cache", icon: Layers, bg: "bg-[#c3f2d0]" },
  { label: "Database", icon: Database, bg: "bg-[#ffcadf]" },
];

const DOJO_LINKS = [
  { href: "/designdojo/learn", label: "Lessons", text: "Scaling, caching, sharding, SOLID and design patterns" },
  { href: "/designdojo/board", label: "HLD board", text: "Draw an architecture and get it reviewed" },
  { href: "/designdojo/dojo", label: "LLD dojo", text: "Quizzes, class design drills and refactors" },
  { href: "/designdojo/challenges", label: "Challenges", text: "Find and fix bugs in a multi-file codebase" },
];

function ServiceCardBody({ name, title, text }: { name: string; title: string; text: string }) {
  return (
    <div className="mt-10">
      <p className="text-sm font-semibold text-[#141413]/75">{title}</p>
      <h3 className="mt-1 text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#141413]">{name}</h3>
      <p className="mt-2.5 text-[15px] leading-[1.5] text-[#141413]/80">{text}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="w-full overflow-x-clip">
      <section className="bg-[#ffecdb] pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.35fr_1fr]">
          <div className="order-2 lg:order-1">
            <h1 className="text-[42px] font-medium leading-[1.15] tracking-[-0.025em] text-[#141413] sm:text-[62px]">
              Learn to design systems and build <span className="dd-mark dd-mark-lavender">Android</span>{" "}
              <span className="dd-mark dd-mark-sky">apps</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg font-medium leading-[1.55] text-[#141413]/75">
              Pixel Perfect is home to DesignDojo, ComposeCamp and PixelFi: two places to learn by doing, and an app
              for understanding your money.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/designdojo"
                className="dd-btn-dark inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
              >
                Practise system design <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/composecamp"
                className="dd-btn-gradient inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
              >
                Start learning Android <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <PixelPerfectLogo className="order-1 w-36 sm:w-48 lg:order-2 lg:w-full lg:max-w-[380px] lg:justify-self-end" outline={4} />
        </div>
      </section>

      <WaveDivider from="#ffecdb" to="#fff7f0" />

      <section className="bg-[#fff7f0] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className={HEADING}>Choose where to start</h2>
          <div className="mt-9 grid gap-4 lg:grid-cols-3">
            <Link href="/designdojo" className={`${CARD} bg-[#eed1ff]`}>
              <div className="flex items-start justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-[16px] border border-[#141413] bg-white">
                  <Network className="h-6 w-6" aria-hidden="true" />
                </span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
              <ServiceCardBody
                title="System design"
                name="DesignDojo"
                text="Short lessons, an architecture board and drills for high-level and low-level design."
              />
            </Link>

            <Link href="/composecamp" className={`${CARD} bg-[#d0f2ff]`}>
              <div className="flex items-start justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-[16px] border border-[#141413] bg-white">
                  <Image src="/composecamp/jc_icon.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
                </span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
              <ServiceCardBody
                title="Android development"
                name="ComposeCamp"
                text="A roadmap from installing Android Studio to building apps with Kotlin and Jetpack Compose."
              />
            </Link>

            <a href="/pixelfi" className={`${CARD} bg-[#c3f2d0]`}>
              <div className="flex items-start justify-between">
                <span className="flex h-14 w-14 items-end justify-center gap-1 rounded-[16px] border border-[#141413] bg-white p-3.5" aria-hidden="true">
                  <span className="h-2 w-1.5 rounded-sm bg-[#141413]" />
                  <span className="h-4 w-1.5 rounded-sm bg-[#141413]" />
                  <span className="h-6 w-1.5 rounded-sm bg-[#141413]" />
                </span>
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
              <ServiceCardBody
                title="Personal finance"
                name="PixelFi"
                text="See cash, investments and liabilities together, with alerts when your spending changes."
              />
            </a>
          </div>
        </div>
      </section>

      <WaveDivider from="#fff7f0" to="#fffffb" shape={1} />

      <section className="bg-[#fffffb] py-12 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className={HEADING}>DesignDojo: read it, draw it, then drill it</h2>
            <ul className="mt-7 divide-y divide-[#141413]/12 border-y border-[#141413]/12">
              {DOJO_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="group flex items-center justify-between gap-4 py-4">
                    <span>
                      <span className="block font-semibold text-[#141413] underline-offset-4 group-hover:underline">
                        {link.label}
                      </span>
                      <span className="mt-0.5 block text-[15px] text-[#5e5851]">{link.text}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[20px] border border-[#141413]/15 bg-[#eed1ff] p-6 sm:p-10" aria-hidden="true">
            <div className="mx-auto flex max-w-[260px] flex-col items-stretch">
              {BOARD_NODES.map(({ label, icon: Icon, bg }, index) => (
                <div key={label} className="flex flex-col items-center">
                  {index > 0 && <span className="h-6 w-[1.5px] bg-[#141413]" />}
                  <span className={`flex w-full items-center gap-3 rounded-[12px] border border-[#141413] px-4 py-3 text-sm font-semibold text-[#141413] ${bg}`}>
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <WaveDivider from="#fffffb" to="#d0f2ff" shape={2} />

      <section className="bg-[#d0f2ff] py-12 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className={HEADING}>ComposeCamp: the whole Android path, in order</h2>
              <p className="mt-3 text-[17px] leading-[1.5] text-[#141413]/75">
                {ANDROID_ROADMAP.length} modules and {ROADMAP_ITEM_IDS.length} steps, using official codelabs,
                documentation and video tutorials.
              </p>
            </div>
            <Link
              href="/composecamp"
              className="dd-btn-dark inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
            >
              Open the roadmap <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ol className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ANDROID_ROADMAP.map((module, index) => (
              <li key={module.id}>
                <Link
                  href={`/composecamp#${module.id}`}
                  className="flex h-full items-center gap-3 rounded-[14px] border border-[#141413]/15 bg-white px-4 py-3.5 text-[15px] font-semibold leading-snug text-[#141413] transition-colors hover:border-[#141413]"
                >
                  <span className="w-6 shrink-0 text-sm tabular-nums text-[#5e5851]">{index + 1}</span>
                  {module.title}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <WaveDivider from="#d0f2ff" to="#c3f2d0" />

      <section className="bg-[#c3f2d0] py-12 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-end gap-8 px-5 sm:px-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className={HEADING}>PixelFi: know where your money is going</h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.6] text-[#141413]/80">
              Bring your accounts into one dashboard. PixelFi flags unusual transactions, warns you when everyday
              spending creeps up, and forecasts your net worth up to 12 months ahead.
            </p>
          </div>
          <div className="lg:justify-self-end">
            <a
              href="/pixelfi"
              className="dd-btn-dark inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
            >
              Open PixelFi <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
