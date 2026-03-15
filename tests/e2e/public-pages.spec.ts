// tests/e2e/public-pages.spec.ts
import { test, expect } from "@playwright/test";

test.describe("RSS Feed", () => {
  test("feed.xml returns valid XML", async ({ request }) => {
    const res = await request.get("/feed.xml");
    expect(res.status()).toBe(200);
    const contentType = res.headers()["content-type"];
    expect(contentType).toContain("xml");
    const text = await res.text();
    expect(text).toContain("<rss");
    expect(text).toContain("<channel>");
  });
});

test.describe("Sitemap", () => {
  test("sitemap.xml returns valid XML", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(text).toContain("<?xml");
    expect(text).toContain("<urlset");
    expect(text).toContain("<url>");
  });
});

test.describe("Robots.txt", () => {
  test("robots.txt disallows admin routes", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(text).toContain("Disallow: /admin/");
    expect(text).toContain("Sitemap:");
  });
});

test.describe("OG Image", () => {
  test("generates OG image for a title", async ({ request }) => {
    const res = await request.get("/api/og?title=Test+Post+Title");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image");
  });

  test("generates OG image with author", async ({ request }) => {
    const res = await request.get("/api/og?title=My+Post&author=Jane+Doe");
    expect(res.status()).toBe(200);
  });
});

test.describe("404 page", () => {
  test("shows custom not-found page", async ({ page }) => {
    await page.goto("/this-page-does-not-exist-xyz-123");
    await expect(page.getByText(/not found|404/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /back home/i })).toBeVisible();
  });
});

test.describe("About page", () => {
  test("renders about page with stats", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { name: /about/i })).toBeVisible();
  });
});

test.describe("Newsletter confirmation", () => {
  test("shows error for missing token", async ({ page }) => {
    await page.goto("/newsletter/confirm");
    await expect(page.getByText(/invalid|not found/i)).toBeVisible();
  });

  test("shows error for invalid token", async ({ page }) => {
    await page.goto("/newsletter/confirm?token=invalid-token-xyz");
    await expect(page.getByText(/invalid|not found/i)).toBeVisible();
  });
});
