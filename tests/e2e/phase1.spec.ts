import { expect, test } from "@playwright/test";

test("Phase 1: sign in, complete lesson for +20 XP, reload, and confirm no double award", async ({
  page,
}) => {
  const uniqueEmail = `e2e-p1-${Date.now()}@designdojo.dev`;

  // 1. Visit sign-in page and use dev-only demo login
  await page.goto("/signin");
  await page.getByLabel("Display name").fill("Phase One Tester");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByRole("button", { name: /Sign in as Demo Learner/i }).click();

  await page.waitForURL("**/designdojo/learn");
  await expect(page.getByRole("heading", { name: "Learn System Design" })).toBeVisible();

  // 2. Open the first HLD lesson
  await page.getByRole("link", { name: /Scaling Basics/i }).click();
  await page.waitForURL("**/designdojo/learn/hld/scaling-basics");
  await expect(page.getByRole("heading", { name: "Scaling Basics" })).toBeVisible();
  await expect(page.getByText("Remember", { exact: true })).toBeVisible();

  // 3. Complete the lesson and verify +20 XP awarded
  await page.getByRole("button", { name: /Mark Complete \(\+20 XP\)/i }).click();
  await expect(page.getByRole("status")).toContainText("+20 XP earned! Total: 20 XP.");

  // 4. Reload and confirm completion + XP persisted
  await page.reload();
  await expect(page.getByRole("button", { name: "Completed" })).toBeVisible();

  // 5. Clicking again must NOT double-award XP
  await page.getByRole("button", { name: "Completed" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Already completed — XP can only be earned once per lesson."
  );

  // 6. Verify progress page reflects exactly 20 XP and 1-day streak
  await page.goto("/progress");
  await expect(page.getByText("20 XP")).toBeVisible();
  await expect(page.getByText("Level 1")).toBeVisible();
  await expect(page.getByText("1 day")).toBeVisible();
});
