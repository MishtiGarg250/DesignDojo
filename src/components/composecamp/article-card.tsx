import Image from "next/image";
import Link from "next/link";
import { formatArticleDate, type ArticleMeta } from "@/lib/content/articles";

export function ArticleCard({ article }: { article: ArticleMeta }) {
  return (
    <Link
      href={`/composecamp/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-[20px] border border-[#141413]/15 bg-white transition-transform hover:-translate-y-1"
    >
      <div className="relative aspect-[2/1] border-b border-[#141413]/15 bg-[#d0f2ff]">
        <Image src={article.cover} alt="" fill sizes="(min-width: 768px) 540px, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-semibold leading-snug tracking-[-0.02em] text-[#141413] underline-offset-4 group-hover:underline">
          {article.title}
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#5e5851]">{article.summary}</p>
        <p className="mt-auto pt-5 text-sm text-[#5e5851]">
          {article.author}, {formatArticleDate(article.publishedAt)}
        </p>
      </div>
    </Link>
  );
}
