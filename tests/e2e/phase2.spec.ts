import { expect, test } from "@playwright/test";

test("Phase 2: open URL Shortener template, verify 6/6 review, break a rule, save, and share", async ({
  page,
}) => {
  const uniqueEmail = `e2e-p2-${Date.now()}@designdojo.dev`;

  // 1. Sign in via dev-only demo login
  await page.goto("/signin?callbackUrl=/board");
  await page.getByLabel("Display name").fill("Phase Two Architect");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByRole("button", { name: /Sign in as Demo Learner/i }).click();
  await page.waitForURL("**/board");

  // 2. Create board from URL Shortener template
  await page.getByRole("button", { name: /Use URL Shortener Template/i }).click();
  await page.waitForURL("**/board/*");
  await expect(page.getByTestId("review-score")).toHaveText("6 / 6");

  // 3. Remove the Queue -> Worker arrow and confirm rule fails live
  const edge = page.locator(".react-flow__edge").last();
  await edge.click({ force: true });
  await page.getByRole("button", { name: /Delete Arrow/i }).click();
  await expect(page.getByTestId("review-score")).toHaveText("5 / 6");
  await expect(page.getByTestId("review-rule-async_queue_worker")).toHaveAttribute(
    "data-status",
    "fail"
  );

  // 4. Save the modified board
  await page.getByRole("button", { name: /^Save$/i }).click();
  await expect(page.getByRole("status")).toContainText("Saved!");

  // 5. Enable public share link and open read-only shared page
  await page.getByRole("button", { name: /^Share$/i }).click();
  await page.getByRole("button", { name: /Private board/i }).click();
  await expect(page.getByText(/Public read-only link enabled/i)).toBeVisible();
  await page.getByRole("link", { name: /Open shared view/i }).click();
  await page.waitForURL("**/board/share/*");
  await expect(page.getByText(/Read-only shared board/i)).toBeVisible();
  await expect(page.getByTestId("review-score")).toHaveText("5 / 6");
});
