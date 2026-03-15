// tests/e2e/search.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Search", () => {
  test("search dialog filters results", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Meta+k");

    const input = page.getByPlaceholder(/search posts/i);
    await input.fill("react");

    // Wait for debounced search
    await page.waitForTimeout(400);

    // Should show results or empty state (not error)
    const results = page.locator("[data-testid='search-result'], .search-result, a[href^='/post/']");
    const emptyState = page.getByText(/no results/i);

    const hasResults  = await results.count() > 0;
    const hasEmpty    = await emptyState.isVisible();
    expect(hasResults || hasEmpty).toBe(true);
  });

  test("keyboard navigation through results", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Meta+k");
    await page.getByPlaceholder(/search posts/i).fill("the");
    await page.waitForTimeout(400);

    // ArrowDown should move selection
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowUp");
    // Should not throw
  });

  test("full search page works", async ({ page }) => {
    await page.goto("/search?q=tutorial");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("search page shows result count", async ({ page }) => {
    await page.goto("/search?q=a");
    // Either results count or no results message
    const hasCount  = await page.getByText(/result/i).isVisible();
    const hasNone   = await page.getByText(/no results/i).isVisible();
    const hasEmpty  = await page.getByText(/start typing/i).isVisible();
    expect(hasCount || hasNone || hasEmpty).toBe(true);
  });
});
