import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ANDROID_ROADMAP,
  ROADMAP_ITEM_IDS,
  getResourceKind,
  isRoadmapItemId,
} from "@/domain/roadmap/android";
import { getAndroidArticle, getAndroidArticles } from "@/lib/content/articles";

const items = ANDROID_ROADMAP.flatMap((module) => module.items);

describe("Android roadmap", () => {
  it("keeps every module and step migrated from the original site", () => {
    expect(ANDROID_ROADMAP).toHaveLength(16);
    expect(items).toHaveLength(42);
  });

  it("uses unique ids for modules and steps", () => {
    expect(new Set(ROADMAP_ITEM_IDS).size).toBe(ROADMAP_ITEM_IDS.length);
    expect(new Set(ANDROID_ROADMAP.map((module) => module.id)).size).toBe(ANDROID_ROADMAP.length);
  });

  it("links every step to an https page", () => {
    for (const item of items) expect(new URL(item.url).protocol, item.id).toBe("https:");
  });

  it("only accepts known step ids", () => {
    expect(isRoadmapItemId("retrofit")).toBe(true);
    expect(isRoadmapItemId("not-a-step")).toBe(false);
  });

  it("labels links by where they lead", () => {
    expect(getResourceKind("https://youtu.be/abc?feature=shared")).toBe("Video");
    expect(getResourceKind("https://youtube.com/playlist?list=abc")).toBe("Playlist");
    expect(getResourceKind("https://www.youtube.com/@PhilippLackner")).toBe("Channel");
    expect(getResourceKind("https://developer.android.com/codelabs/x#0")).toBe("Codelab");
    expect(getResourceKind("https://developer.android.com/studio")).toBe("Tool");
    expect(getResourceKind("https://firebase.google.com/docs/android/setup")).toBe("Docs");
  });
});

describe("Android articles", () => {
  it("parses both articles and finds their cover images", () => {
    const articles = getAndroidArticles();
    expect(articles.map((article) => article.slug)).toEqual([
      "android-native-introduction",
      "flutter-react-native-android",
    ]);
    for (const { cover } of articles) {
      expect(fs.existsSync(path.join(process.cwd(), "public", cover)), cover).toBe(true);
    }
  });

  it("returns null for an unknown slug", () => {
    expect(getAndroidArticle("../secrets")).toBeNull();
  });
});
