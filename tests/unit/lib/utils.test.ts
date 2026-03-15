// tests/unit/lib/utils.test.ts
import { describe, it, expect } from "vitest";
import {
  cn, createSlug, formatDate, formatViews,
  truncate, generateExcerpt, getReadingTime, formatBytes,
} from "@/lib/utils";

describe("cn()", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });
  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });
  it("deduplicates tailwind classes (last wins)", () => {
    expect(cn("p-4", "p-6")).toBe("p-6");
  });
});

describe("createSlug()", () => {
  it("lowercases and hyphenates", () => {
    expect(createSlug("Hello World")).toBe("hello-world");
  });
  it("strips special characters", () => {
    expect(createSlug("React & TypeScript!")).toBe("react-typescript");
  });
  it("handles Bengali text (produces empty or transliteration)", () => {
    const result = createSlug("বাংলা");
    expect(typeof result).toBe("string");
  });
  it("trims whitespace", () => {
    expect(createSlug("  Trimmed  ")).toBe("trimmed");
  });
});

describe("formatViews()", () => {
  it("returns raw number under 1000", () => {
    expect(formatViews(999)).toBe("999");
  });
  it("formats thousands", () => {
    expect(formatViews(1500)).toBe("1.5K");
  });
  it("formats millions", () => {
    expect(formatViews(2_400_000)).toBe("2.4M");
  });
  it("handles zero", () => {
    expect(formatViews(0)).toBe("0");
  });
});

describe("truncate()", () => {
  it("returns original if shorter than limit", () => {
    expect(truncate("short", 20)).toBe("short");
  });
  it("truncates at word boundary and adds ellipsis", () => {
    const result = truncate("This is a long string", 10);
    expect(result).toMatch(/…$/);
    expect(result.length).toBeLessThanOrEqual(11); // 10 + ellipsis
  });
  it("uses default length of 120", () => {
    const long = "a".repeat(200);
    expect(truncate(long)).toHaveLength(121); // 120 + ellipsis
  });
});

describe("generateExcerpt()", () => {
  it("strips HTML tags", () => {
    expect(generateExcerpt("<p>Hello <strong>World</strong></p>")).toBe("Hello World");
  });
  it("collapses whitespace", () => {
    expect(generateExcerpt("<p>  multiple   spaces  </p>")).toBe("multiple spaces");
  });
  it("truncates to given length", () => {
    const html = "<p>" + "word ".repeat(100) + "</p>";
    expect(generateExcerpt(html, 50).length).toBeLessThanOrEqual(51);
  });
});

describe("getReadingTime()", () => {
  it("returns at least 1 minute", () => {
    expect(getReadingTime("short")).toBe(1);
  });
  it("estimates correctly for ~200 wpm", () => {
    const content = Array(400).fill("word").join(" ");
    expect(getReadingTime(content)).toBe(2);
  });
  it("strips HTML before counting", () => {
    const html = `<p>${Array(200).fill("word").join(" ")}</p>`;
    expect(getReadingTime(html)).toBe(1);
  });
});

describe("formatBytes()", () => {
  it("formats bytes", () => {
    expect(formatBytes(512)).toBe("512 B");
  });
  it("formats kilobytes", () => {
    expect(formatBytes(1536)).toBe("1.5 KB");
  });
  it("formats megabytes", () => {
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
  });
  it("handles zero", () => {
    expect(formatBytes(0)).toBe("0 B");
  });
});
