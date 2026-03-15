// tests/unit/lib/validations.test.ts
import { describe, it, expect } from "vitest";
import {
  createPostSchema, createCommentSchema,
  newsletterSchema, categorySchema, tagSchema, searchQuerySchema,
} from "@/lib/validations";

describe("createPostSchema", () => {
  const valid = {
    title:   "My Post",
    slug:    "my-post",
    content: "Some content here",
    language: "EN" as const,
    status:   "DRAFT" as const,
    featured: false,
    tags:     [],
  };

  it("accepts valid post", () => {
    expect(() => createPostSchema.parse(valid)).not.toThrow();
  });

  it("rejects empty title", () => {
    expect(() => createPostSchema.parse({ ...valid, title: "" })).toThrow();
  });

  it("rejects invalid slug (spaces)", () => {
    expect(() => createPostSchema.parse({ ...valid, slug: "my post" })).toThrow();
  });

  it("rejects invalid slug (uppercase)", () => {
    expect(() => createPostSchema.parse({ ...valid, slug: "MyPost" })).toThrow();
  });

  it("rejects invalid language", () => {
    expect(() => createPostSchema.parse({ ...valid, language: "FR" })).toThrow();
  });

  it("accepts BOTH language", () => {
    expect(() => createPostSchema.parse({ ...valid, language: "BOTH" })).not.toThrow();
  });

  it("rejects seoTitle over 70 chars", () => {
    expect(() => createPostSchema.parse({ ...valid, seoTitle: "x".repeat(71) })).toThrow();
  });
});

describe("createCommentSchema", () => {
  it("accepts valid comment", () => {
    const data = { postId: "clxxxxxxxxxxxxxxxxxxxxxxxx", content: "Great post!" };
    expect(() => createCommentSchema.parse(data)).not.toThrow();
  });

  it("rejects empty content", () => {
    expect(() => createCommentSchema.parse({ postId: "clxxxxx", content: "" })).toThrow();
  });

  it("rejects content over 2000 chars", () => {
    expect(() => createCommentSchema.parse({
      postId: "clxxxxx",
      content: "x".repeat(2001),
    })).toThrow();
  });

  it("validates guest email format", () => {
    expect(() => createCommentSchema.parse({
      postId: "clxxxxx", content: "Hi", guestEmail: "notanemail",
    })).toThrow();
  });
});

describe("newsletterSchema", () => {
  it("accepts valid email", () => {
    expect(() => newsletterSchema.parse({ email: "test@example.com" })).not.toThrow();
  });

  it("rejects invalid email", () => {
    expect(() => newsletterSchema.parse({ email: "notvalid" })).toThrow();
  });

  it("defaults locale to en", () => {
    const result = newsletterSchema.parse({ email: "test@example.com" });
    expect(result.locale).toBe("en");
  });

  it("accepts bn locale", () => {
    expect(() => newsletterSchema.parse({ email: "test@example.com", locale: "bn" })).not.toThrow();
  });
});

describe("categorySchema", () => {
  const valid = { name: "Tech", slug: "tech" };

  it("accepts valid category", () => {
    expect(() => categorySchema.parse(valid)).not.toThrow();
  });

  it("rejects invalid slug (uppercase)", () => {
    expect(() => categorySchema.parse({ name: "Tech", slug: "Tech" })).toThrow();
  });

  it("rejects invalid color format", () => {
    expect(() => categorySchema.parse({ ...valid, color: "red" })).toThrow();
  });

  it("accepts valid hex color", () => {
    expect(() => categorySchema.parse({ ...valid, color: "#ff5733" })).not.toThrow();
  });
});

describe("searchQuerySchema", () => {
  it("rejects query shorter than 2 chars", () => {
    expect(() => searchQuerySchema.parse({ q: "a" })).toThrow();
  });

  it("defaults page to 1", () => {
    const r = searchQuerySchema.parse({ q: "hello" });
    expect(r.page).toBe(1);
  });

  it("coerces string page to number", () => {
    const r = searchQuerySchema.parse({ q: "hello", page: "3" });
    expect(r.page).toBe(3);
  });

  it("caps limit at 50", () => {
    expect(() => searchQuerySchema.parse({ q: "hi", limit: "100" })).toThrow();
  });
});
