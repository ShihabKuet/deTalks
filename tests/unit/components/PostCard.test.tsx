// tests/unit/components/PostCard.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PostCard } from "@/components/blog/PostCard";
import type { PostListItem } from "@/types/post";

const mockPost: PostListItem = {
  id:          "post-1",
  title:       "Understanding TypeScript Generics",
  titleBn:     "টাইপস্ক্রিপ্ট জেনেরিক্স বোঝা",
  slug:        "understanding-typescript-generics",
  excerpt:     "A deep dive into TypeScript generics with practical examples.",
  excerptBn:   null,
  coverImage:  null,
  language:    "EN",
  status:      "PUBLISHED",
  featured:    false,
  readingTime: 8,
  viewCount:   1250,
  likeCount:   47,
  commentCount:12,
  publishedAt: "2024-11-15T10:00:00Z",
  author: {
    id:    "author-1",
    name:  "Jane Doe",
    image: null,
  },
  category: {
    id:     "cat-1",
    name:   "Technical Writing",
    nameBn: "প্রযুক্তি লেখা",
    slug:   "technical-writing",
    color:  "#6366f1",
  },
  tags: [
    { tag: { id: "tag-1", name: "TypeScript", slug: "typescript" } },
    { tag: { id: "tag-2", name: "Tutorial",   slug: "tutorial"   } },
  ],
};

describe("PostCard (default variant)", () => {
  it("renders the post title", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText("Understanding TypeScript Generics")).toBeInTheDocument();
  });

  it("renders the excerpt", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText(/deep dive into TypeScript/)).toBeInTheDocument();
  });

  it("renders the author name", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
  });

  it("renders the category badge", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText("Technical Writing")).toBeInTheDocument();
  });

  it("renders reading time", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText(/8m/)).toBeInTheDocument();
  });

  it("renders tag pills", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText("#TypeScript")).toBeInTheDocument();
    expect(screen.getByText("#Tutorial")).toBeInTheDocument();
  });

  it("title links to correct post URL", () => {
    render(<PostCard post={mockPost} />);
    const links = screen.getAllByRole("link");
    const titleLink = links.find((l) =>
      l.getAttribute("href") === "/post/understanding-typescript-generics"
    );
    expect(titleLink).toBeDefined();
  });

  it("shows formatted view count", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText("1.2K")).toBeInTheDocument();
  });
});

describe("PostCard (compact variant)", () => {
  it("renders compact layout", () => {
    render(<PostCard post={mockPost} variant="compact" />);
    expect(screen.getByText("Understanding TypeScript Generics")).toBeInTheDocument();
  });

  it("shows reading time in compact view", () => {
    render(<PostCard post={mockPost} variant="compact" />);
    expect(screen.getByText(/8 min read/)).toBeInTheDocument();
  });
});

describe("PostCard (horizontal variant)", () => {
  it("renders the category in horizontal mode", () => {
    render(<PostCard post={mockPost} variant="horizontal" />);
    expect(screen.getByText("Technical Writing")).toBeInTheDocument();
  });
});

describe("PostCard without optional fields", () => {
  it("renders without excerpt", () => {
    render(<PostCard post={{ ...mockPost, excerpt: null }} />);
    expect(screen.getByText("Understanding TypeScript Generics")).toBeInTheDocument();
  });

  it("renders without category", () => {
    render(<PostCard post={{ ...mockPost, category: null }} />);
    expect(screen.queryByText("Technical Writing")).not.toBeInTheDocument();
  });

  it("shows author initial when no image", () => {
    render(<PostCard post={mockPost} />);
    expect(screen.getByText("J")).toBeInTheDocument();
  });
});
