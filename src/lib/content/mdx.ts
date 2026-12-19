import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

export const LESSONS_ROOT = path.join(process.cwd(), "content", "lessons");

export const trackParamSchema = z.enum(["hld", "lld"]);
export type TrackParam = z.infer<typeof trackParamSchema>;

export const lessonResourceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  kind: z.enum(["article", "video", "docs", "book"]).optional(),
});

export const lessonFrontmatterSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  track: z.enum(["HLD", "LLD"]),
  order: z.number().int().positive(),
  summary: z.string().min(1),
  remember: z.string().min(1),
  estimatedMinutes: z.number().int().positive().default(5),
  xpReward: z.number().int().positive().default(20),
  resources: z.array(lessonResourceSchema).default([]),
});

export type LessonFrontmatter = z.infer<typeof lessonFrontmatterSchema>;

export interface LessonDocument {
  meta: LessonFrontmatter;
  content: string;
  filePath: string;
}

export function getLessonMetaList(track?: TrackParam): LessonFrontmatter[] {
  const tracks: TrackParam[] = track ? [track] : ["hld", "lld"];
  const lessons: LessonFrontmatter[] = [];

  for (const t of tracks) {
    const dir = path.join(LESSONS_ROOT, t);
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const raw = fs.readFileSync(fullPath, "utf8");
      const { data } = matter(raw);
      const parsed = lessonFrontmatterSchema.parse(data);
      lessons.push(parsed);
    }
  }

  return lessons.sort((a, b) => {
    if (a.track !== b.track) return a.track.localeCompare(b.track);
    return a.order - b.order;
  });
}

export function getLessonBySlug(track: TrackParam, slug: string): LessonDocument | null {
  const safeSlug = slug.replace(/[^a-zA-Z0-9-_]/g, "");
  if (!safeSlug || safeSlug !== slug) return null;

  const dir = path.join(LESSONS_ROOT, track);
  const mdxPath = path.join(dir, `${safeSlug}.mdx`);
  const mdPath = path.join(dir, `${safeSlug}.md`);
  const target = fs.existsSync(mdxPath) ? mdxPath : fs.existsSync(mdPath) ? mdPath : null;

  if (!target) return null;

  const raw = fs.readFileSync(target, "utf8");
  const { data, content } = matter(raw);
  const meta = lessonFrontmatterSchema.parse(data);

  return {
    meta,
    content,
    filePath: target,
  };
}
