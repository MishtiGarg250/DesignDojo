import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseChallenge, resolveProjectFiles } from "../src/index.js";
async function fixture(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "challenge-parser-"));
  await mkdir(path.join(root, "project/nested"), { recursive: true }); await mkdir(path.join(root, "tests/public"), { recursive: true }); await mkdir(path.join(root, "tests/hidden"), { recursive: true });
  await writeFile(path.join(root, "challenge.mdx"), "---\nid: test-challenge\nslug: test-challenge\ntitle: Test\ndifficulty: easy\ncategory: backend\nestimatedTime: 20\ntags: [api]\n---\n\n# Test\n\n<Hint title=\"A hint\">Try again.</Hint>");
  await writeFile(path.join(root, "project.json"), JSON.stringify({ id: "test-challenge", version: "1.0.0", runtime: "node", language: "typescript", backend: { path: "project", command: "npm test", port: 5000 }, tests: { publicPath: "tests/public", hiddenPath: "tests/hidden", command: "npm test", timeout: 30000 } }));
  await writeFile(path.join(root, "project/nested/file.ts"), "export const ok = true;"); await writeFile(path.join(root, "tests/public/case.test.ts"), "public"); await writeFile(path.join(root, "tests/hidden/case.test.ts"), "hidden"); return root;
}
describe("parseChallenge", () => {
  it("parses metadata, compiles MDX, resolves nested files, and separates hidden tests", async () => { const challenge = await parseChallenge(await fixture()); expect(challenge.metadata.title).toBe("Test"); expect(challenge.compiledContent).toContain("Hint"); expect(challenge.files.map((f) => f.path)).toContain("project/nested/file.ts"); expect(challenge.tests.public).toHaveLength(1); expect(challenge.tests.hidden).toHaveLength(1); expect(challenge.files.some((f) => f.path.includes("hidden"))).toBe(false); });
  it("reports missing MDX and manifest files", async () => { const mdxRoot = await fixture(); await rm(path.join(mdxRoot, "challenge.mdx")); await expect(parseChallenge(mdxRoot)).rejects.toThrow(/challenge\.mdx/); const manifestRoot = await fixture(); await rm(path.join(manifestRoot, "project.json")); await expect(parseChallenge(manifestRoot)).rejects.toThrow(/project\.json/); });
  it("rejects invalid frontmatter and manifests", async () => { const root = await fixture(); await writeFile(path.join(root, "challenge.mdx"), "---\nid: [bad\n---\nHello"); await expect(parseChallenge(root)).rejects.toThrow(/frontmatter/); await writeFile(path.join(root, "challenge.mdx"), "---\nid: test-challenge\nslug: test-challenge\ntitle: Test\ndifficulty: easy\ncategory: backend\nestimatedTime: 20\n---\n# Test"); await writeFile(path.join(root, "project.json"), "{}"); await expect(parseChallenge(root)).rejects.toThrow(/manifest/); });
  it("rejects missing and empty required directories and unsafe paths", async () => { const root = await fixture(); await expect(resolveProjectFiles(root, "../outside")).rejects.toThrow(/safe relative|escapes/); await rm(path.join(root, "project"), { recursive: true }); await expect(resolveProjectFiles(root, "project")).rejects.toThrow(/not found/); const empty = await fixture(); await rm(path.join(empty, "project/nested/file.ts")); await expect(resolveProjectFiles(empty, "project/nested")).rejects.toThrow(/no files/); });
  it("reports MDX compilation errors", async () => { const root = await fixture(); await writeFile(path.join(root, "challenge.mdx"), "---\nid: test-challenge\nslug: test-challenge\ntitle: Test\ndifficulty: easy\ncategory: backend\nestimatedTime: 20\n---\n\n<Hint title={oops>bad</Hint>"); await expect(parseChallenge(root)).rejects.toThrow(/MDX compilation failed/); });
});
