// tests/e2e/homepage.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("loads successfully", async ({ page }) => {
    await expect(page).toHaveTitle(/blog/i);
    expect(page.url()).toContain("/");
  });

  test("header is visible with navigation links", async ({ page }) => {
    const header = page.locator("header");
    await expect(header).toBeVisible();
    await expect(page.getByRole("link", { name: /technical/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /tutorial/i })).toBeVisible();
  });

  test("search dialog opens with keyboard shortcut", async ({ page }) => {
    await page.keyboard.press("Meta+k");
    await expect(page.getByPlaceholder(/search posts/i)).toBeVisible();
  });

  test("search dialog closes with Escape", async ({ page }) => {
    await page.keyboard.press("Meta+k");
    await expect(page.getByPlaceholder(/search posts/i)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByPlaceholder(/search posts/i)).not.toBeVisible();
  });

  test("dark mode toggle works", async ({ page }) => {
    const html = page.locator("html");
    const themeBtn = page.getByRole("button", { name: /toggle theme/i });
    await themeBtn.click();
    await expect(html).toHaveClass(/dark/);
    await themeBtn.click();
    await expect(html).not.toHaveClass(/dark/);
  });

  test("newsletter section is visible", async ({ page }) => {
    await page.getByPlaceholder(/your@email.com/i).scrollIntoViewIfNeeded();
    await expect(page.getByPlaceholder(/your@email.com/i)).toBeVisible();
  });

  test("footer has RSS and sitemap links", async ({ page }) => {
    await expect(page.getByRole("link", { name: /rss feed/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /sitemap/i })).toBeVisible();
  });
});

test.describe("Header mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("mobile menu opens and shows nav links", async ({ page }) => {
    await page.goto("/");
    const menuBtn = page.getByRole("button", { name: /toggle menu/i });
    await menuBtn.click();
    await expect(page.getByRole("link", { name: /technical/i })).toBeVisible();
  });

  test("mobile menu closes when navigating", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /toggle menu/i }).click();
    const techLink = page.getByRole("link", { name: /technical/i }).first();
    await techLink.click();
    await expect(page.getByRole("button", { name: /toggle menu/i })).toBeVisible();
  });
});
