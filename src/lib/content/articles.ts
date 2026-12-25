import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const ANDROID_ARTICLES_ROOT = path.join(process.cwd(), "content", "articles", "android");

export const articleFrontmatterSchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  summary: z.string().min(1),
  author: z.string().min(1),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cover: z.string().startsWith("/"),
});

export type ArticleMeta = z.infer<typeof articleFrontmatterSchema>;

export interface ArticleDocument {
  meta: ArticleMeta;
  content: string;
}

function readArticles(): ArticleDocument[] {
  return fs
    .readdirSync(ANDROID_ARTICLES_ROOT)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(ANDROID_ARTICLES_ROOT, file), "utf8"));
      return { meta: articleFrontmatterSchema.parse(data), content };
    });
}

/** Android articles, oldest first so the introduction leads. */
export function getAndroidArticles(): ArticleMeta[] {
  return readArticles()
    .map((article) => article.meta)
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
}

export function getAndroidArticle(slug: string): ArticleDocument | null {
  return readArticles().find((article) => article.meta.slug === slug) ?? null;
}

export function formatArticleDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(isoDate));
}
