import { readFile } from "node:fs/promises";
import path from "node:path";
import { ParserError } from "../errors/parser-error.js";
import { compileMdx } from "../compiler/compile-mdx.js";
import type { Challenge } from "../types/index.js";
import { parseManifest } from "./parse-manifest.js";
import { parseMdx } from "./parse-mdx.js";
import { resolveProjectFiles } from "../resolvers/resolve-project-files.js";
import { isWithin } from "../utils/file-utils.js";
async function readRequired(file: string): Promise<string> { try { return await readFile(file, "utf8"); } catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") throw new ParserError("required file not found", file); throw error; } }
export async function parseChallenge(challengeDirectory: string): Promise<Challenge> {
  const directory = path.resolve(challengeDirectory); const mdxPath = path.join(directory, "challenge.mdx"); const manifestPath = path.join(directory, "project.json");
  const [mdxSource, manifestSource] = await Promise.all([readRequired(mdxPath), readRequired(manifestPath)]);
  const { metadata, content } = parseMdx(mdxSource, mdxPath); const project = parseManifest(manifestSource, manifestPath);
  if (metadata.id !== project.id) throw new ParserError(`challenge id '${metadata.id}' does not match manifest id '${project.id}'`, manifestPath);
  const projectRoots = [project.frontend?.path, project.backend?.path].filter((p): p is string => Boolean(p));
  const requiredDirectories = [...new Set([...projectRoots, project.tests.publicPath, project.tests.hiddenPath])];
  const resolved = new Map(await Promise.all(requiredDirectories.map(async (relative) => [relative, await resolveProjectFiles(directory, relative)] as const)));
  const testPaths = [project.tests.publicPath, project.tests.hiddenPath];
  const files = projectRoots.flatMap((root) => resolved.get(root) ?? []).filter((file) => !testPaths.some((testPath) => isWithin(testPath, file.path)));
  const tests = { public: resolved.get(project.tests.publicPath) ?? [], hidden: resolved.get(project.tests.hiddenPath) ?? [] };
  return { metadata, content, compiledContent: await compileMdx(content, mdxPath), project, files, tests };
}
