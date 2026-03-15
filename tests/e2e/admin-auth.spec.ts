// tests/e2e/admin-auth.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Admin authentication", () => {
  test("redirects unauthenticated user from admin to sign-in", async ({ page }) => {
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/auth\/signin/);
  });

  test("sign-in page renders Google and GitHub buttons", async ({ page }) => {
    await page.goto("/auth/signin");
    await expect(page.getByText(/continue with google/i)).toBeVisible();
    await expect(page.getByText(/continue with github/i)).toBeVisible();
  });

  test("sign-in page has link back to blog", async ({ page }) => {
    await page.goto("/auth/signin");
    const backLink = page.getByRole("link", { name: /back to/i });
    await expect(backLink).toBeVisible();
    await backLink.click();
    await expect(page).toHaveURL("/");
  });

  test("callbackUrl is preserved in redirect", async ({ page }) => {
    await page.goto("/admin/posts");
    const url = page.url();
    expect(url).toContain("callbackUrl");
    expect(url).toContain(encodeURIComponent("/admin/posts"));
  });
});

test.describe("Admin routes - API protection", () => {
  test("POST /api/posts returns 401 without session", async ({ request }) => {
    const res = await request.post("/api/posts", {
      data: { title: "Test", slug: "test", content: "{}" },
    });
    expect(res.status()).toBe(401);
  });

  test("DELETE /api/posts/fake-id returns 401 without session", async ({ request }) => {
    const res = await request.delete("/api/posts/fake-id-12345");
    expect(res.status()).toBe(401);
  });

  test("PATCH /api/settings returns 401 without session", async ({ request }) => {
    const res = await request.patch("/api/settings", {
      data: { site_title: "Hacked" },
    });
    expect(res.status()).toBe(401);
  });
});
