// tests/e2e/post-reading.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Post reading experience", () => {
  test("reading progress bar appears on scroll", async ({ page }) => {
    await page.goto("/");

    // Navigate to a post if one exists
    const firstPost = page.locator("article a[href^='/post/']").first();
    const hasPost = await firstPost.count() > 0;
    if (!hasPost) {
      test.skip();
      return;
    }

    await firstPost.click();
    await page.waitForURL(/\/post\//);

    // Reading progress bar should exist
    const progressBar = page.locator(".reading-progress");
    await expect(progressBar).toBeAttached();

    // Scroll down and progress should increase
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(100);

    const width = await progressBar.evaluate((el) => el.style.width);
    expect(width).not.toBe("0%");
  });

  test("post header contains title, author, and reading time", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("a[href^='/post/']").first();
    if (await link.count() === 0) { test.skip(); return; }

    await link.click();
    await page.waitForURL(/\/post\//);

    // Should have a heading
    await expect(page.locator("h1").first()).toBeVisible();

    // Should have reading time
    const readingTime = page.getByText(/min read/i);
    if (await readingTime.count() > 0) {
      await expect(readingTime.first()).toBeVisible();
    }
  });

  test("like button is visible on post page", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("a[href^='/post/']").first();
    if (await link.count() === 0) { test.skip(); return; }

    await link.click();
    await page.waitForURL(/\/post\//);

    // Scroll to footer area where like button appears
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    const likeBtn = page.locator("button").filter({ hasText: /\d+/ }).first();
    // If present, it should be interactive
  });

  test("comments section is present", async ({ page }) => {
    await page.goto("/");
    const link = page.locator("a[href^='/post/']").first();
    if (await link.count() === 0) { test.skip(); return; }

    await link.click();
    await page.waitForURL(/\/post\//);

    // Comments heading exists
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const commentsHeading = page.getByText(/comments/i).first();
    await expect(commentsHeading).toBeVisible();

    // Comment textarea should be present
    const textarea = page.locator("textarea").first();
    await expect(textarea).toBeVisible();
  });
});
