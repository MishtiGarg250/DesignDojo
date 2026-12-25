import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { ArticleCard } from "@/components/composecamp/article-card";
import { RoadmapTracker } from "@/components/composecamp/roadmap-tracker";
import { WaveDivider } from "@/components/layout/wave-divider";
import { ANDROID_PACE, ANDROID_ROADMAP, ROADMAP_ITEM_IDS } from "@/domain/roadmap/android";
import { auth } from "@/lib/auth/auth";
import { getAndroidArticles } from "@/lib/content/articles";
import { getCompletedRoadmapItemIds } from "@/server/services/gamification.service";

export const dynamic = "force-dynamic";

const TOOLS = [
  { src: "/composecamp/kotlin.png", name: "Kotlin", tilt: "-rotate-6", bg: "bg-[#eed1ff]" },
  { src: "/composecamp/jc_icon.png", name: "Jetpack Compose", tilt: "translate-y-6 rotate-3", bg: "bg-[#fff7f0]" },
  { src: "/composecamp/android.png", name: "Android", tilt: "-rotate-2", bg: "bg-[#c3f2d0]" },
];

const PACE_COLORS = ["bg-[#ffecdb]", "bg-[#d0f2ff]", "bg-[#eed1ff]", "bg-[#c3f2d0]"];

export default async function ComposeCampPage() {
  const session = await auth();
  const completedIds = session ? await getCompletedRoadmapItemIds(session.user.id) : [];
  const articles = getAndroidArticles();

  return (
    <div className="w-full overflow-x-clip">
      <section className="bg-[#d0f2ff] pb-14 pt-12 sm:pb-20 sm:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="text-[42px] font-medium leading-[1.15] tracking-[-0.025em] text-[#141413] sm:text-[60px]">
              Become an <span className="dd-mark dd-mark-mint">Android</span> developer, one step at a time
            </h1>
            <p className="mt-5 max-w-xl text-lg font-medium leading-[1.55] text-[#141413]/75">
              ComposeCamp takes you from installing Android Studio to building full apps with Kotlin, Jetpack
              Compose and Firebase.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="#roadmap"
                className="dd-btn-dark inline-flex items-center justify-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold"
              >
                See the roadmap <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/composecamp/articles"
                className="dd-btn-pill inline-flex items-center justify-center px-5 py-3 text-sm font-semibold"
              >
                Read the articles
              </Link>
            </div>
          </div>

          <ul aria-label="What you will use" className="flex justify-center gap-3 pb-6 sm:gap-5">
            {TOOLS.map((tool) => (
              <li
                key={tool.name}
                className={`flex w-[31%] max-w-[136px] flex-col items-center gap-3 rounded-[20px] border border-[#141413] p-3 pb-4 text-center sm:p-5 ${tool.bg} ${tool.tilt}`}
              >
                <Image src={tool.src} alt="" width={64} height={64} className="h-12 w-12 object-contain sm:h-16 sm:w-16" />
                <span className="text-xs font-semibold leading-tight text-[#141413] sm:text-sm">{tool.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <WaveDivider from="#d0f2ff" to="#fff7f0" />

      <section id="roadmap" className="scroll-mt-16 bg-[#fff7f0] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]">
            The Android roadmap
          </h2>
          <p className="mb-10 mt-3 max-w-2xl text-[17px] leading-[1.5] text-[#5e5851]">
            {ANDROID_ROADMAP.length} modules and {ROADMAP_ITEM_IDS.length} steps. Work through them in order, or
            jump to the part you need.
          </p>
          <RoadmapTracker initialCompletedIds={completedIds} isAuthenticated={Boolean(session)} />
        </div>
      </section>

      <WaveDivider from="#fff7f0" to="#fffffb" shape={1} />

      <section className="bg-[#fffffb] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]">
            A suggested pace
          </h2>
          <p className="mt-3 max-w-2xl text-[17px] leading-[1.5] text-[#5e5851]">
            Eight months from your first program to an app on the Play Store.
          </p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ANDROID_PACE.map((stage, index) => (
              <li key={stage.period} className={`rounded-[20px] p-6 ${PACE_COLORS[index]}`}>
                <p className="text-sm font-semibold text-[#141413]/75">{stage.period}</p>
                <h3 className="mt-2 text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-[#141413]">
                  {stage.title}
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-4 text-[15px] leading-snug text-[#141413]/80">
                  {stage.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <WaveDivider from="#fffffb" to="#c3f2d0" shape={2} />

      <section className="bg-[#c3f2d0] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#141413]">
            Read before you start
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
