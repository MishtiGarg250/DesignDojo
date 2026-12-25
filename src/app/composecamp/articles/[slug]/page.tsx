import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft } from "lucide-react";
import { formatArticleDate, getAndroidArticle, getAndroidArticles } from "@/lib/content/articles";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAndroidArticles().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = getAndroidArticle((await params).slug);
  if (!article) return { title: "Article not found" };
  return { title: article.meta.title, description: article.meta.summary };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const article = getAndroidArticle((await params).slug);
  if (!article) notFound();
  const { meta, content } = article;

  return (
    <article className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/composecamp/articles"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5e5851] hover:text-[#141413]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All articles
      </Link>
      <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.025em] text-[#141413] sm:text-[42px]">
        {meta.title}
      </h1>
      <p className="mt-4 text-sm text-[#5e5851]">
        By {meta.author}, <time dateTime={meta.publishedAt}>{formatArticleDate(meta.publishedAt)}</time>
      </p>
      <div className="relative mt-8 aspect-[2/1] overflow-hidden rounded-[20px] border border-[#141413]/15 bg-[#d0f2ff]">
        <Image src={meta.cover} alt="" fill priority sizes="(min-width: 768px) 704px, 100vw" className="object-cover" />
      </div>
      <div className="prose prose-neutral mt-10 max-w-none text-[#2c2926] prose-headings:font-semibold prose-headings:tracking-[-0.01em] prose-headings:text-[#141413] prose-p:leading-7 prose-strong:text-[#141413]">
        <MDXRemote source={content} />
      </div>
      <Link
        href="/composecamp#roadmap"
        className="dd-btn-dark mt-10 inline-flex rounded-[10px] px-5 py-3 text-sm font-semibold"
      >
        Go to the Android roadmap
      </Link>
    </article>
  );
}
