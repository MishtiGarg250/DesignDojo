import { expect, test } from "@playwright/test";

const PAGES = [
  { path: "/", heading: /Learn to design systems/ },
  { path: "/designdojo", heading: /Learn to design systems that/ },
  { path: "/designdojo/learn", heading: "Learn System Design" },
  { path: "/composecamp", heading: /Become an Android developer/ },
  { path: "/composecamp/articles", heading: "Android articles" },
  { path: "/composecamp/articles/flutter-react-native-android", heading: /Flutter vs React Native/ },
];

for (const { path, heading } of PAGES) {
  test(`${path} loads`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  });
}

test("old DesignDojo URLs redirect, keeping the rest of the path", async ({ request }) => {
  for (const [from, to] of [
    ["/learn", "/designdojo/learn"],
    ["/learn/hld/caching", "/designdojo/learn/hld/caching"],
    ["/board/share/abc?x=1", "/designdojo/board/share/abc?x=1"],
    ["/dojo/quiz", "/designdojo/dojo/quiz"],
    ["/challenges", "/designdojo/challenges"],
  ] as const) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(response.headers().location, from).toBe(to);
  }
});

test("/pixelfi redirects to the PixelFi app", async ({ request }) => {
  const response = await request.get("/pixelfi", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe("https://pixel-fi-one.vercel.app/");
});

test("roadmap progress cannot be changed while signed out", async ({ request }) => {
  const post = await request.post("/api/roadmap/retrofit/complete");
  const del = await request.delete("/api/roadmap/retrofit/complete");
  expect([post.status(), del.status()]).toEqual([401, 401]);
});
