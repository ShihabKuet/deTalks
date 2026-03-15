// tests/unit/components/PostGrid.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PostGrid } from "@/components/blog/PostGrid";
import type { PostListItem } from "@/types/post";

const makePost = (id: string, title: string): PostListItem => ({
  id,
  title,
  titleBn:     null,
  slug:        id,
  excerpt:     `Excerpt for ${title}`,
  excerptBn:   null,
  coverImage:  null,
  language:    "EN",
  status:      "PUBLISHED",
  featured:    false,
  readingTime: 3,
  viewCount:   100,
  likeCount:   10,
  commentCount:5,
  publishedAt: "2024-12-01T00:00:00Z",
  author:   { id: "a1", name: "Author", image: null },
  category: null,
  tags:     [],
});

describe("PostGrid", () => {
  it("renders a grid of post cards", () => {
    const posts = [makePost("p1", "First Post"), makePost("p2", "Second Post")];
    render(<PostGrid posts={posts} />);
    expect(screen.getByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();
  });

  it("shows empty state when no posts", () => {
    render(<PostGrid posts={[]} />);
    expect(screen.getByText(/no posts found/i)).toBeInTheDocument();
  });

  it("renders 2-column layout when columns=2", () => {
    const posts = [makePost("p1", "Post One"), makePost("p2", "Post Two")];
    const { container } = render(<PostGrid posts={posts} columns={2} />);
    const grid = container.querySelector(".grid");
    expect(grid?.className).toContain("sm:grid-cols-2");
  });

  it("renders 3-column layout by default", () => {
    const posts = [makePost("p1", "Post")];
    const { container } = render(<PostGrid posts={posts} />);
    const grid = container.querySelector(".grid");
    expect(grid?.className).toContain("xl:grid-cols-3");
  });
});
