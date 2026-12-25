import type { Metadata } from "next";
import { ArticleCard } from "@/components/composecamp/article-card";
import { getAndroidArticles } from "@/lib/content/articles";

export const metadata: Metadata = {
  title: "Android articles",
  description: "Articles on native Android development and how it compares with Flutter and React Native.",
};

export default function ArticlesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="text-4xl font-medium tracking-[-0.025em] text-[#141413] sm:text-5xl">Android articles</h1>
      <p className="mt-4 max-w-2xl text-[17px] leading-[1.5] text-[#5e5851]">
        Background reading to go with the roadmap.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {getAndroidArticles().map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </div>
  );
}
