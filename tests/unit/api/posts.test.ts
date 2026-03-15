// tests/unit/api/posts.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/posts/route";
import { NextRequest } from "next/server";
import { db } from "@/lib/db/client";

// Mock auth
vi.mock("@/lib/auth/helpers", () => ({
  getCurrentUser: vi.fn(),
  canWrite: vi.fn(),
}));

import { getCurrentUser, canWrite } from "@/lib/auth/helpers";

const mockAuthor = {
  id: "user-1", name: "Test Author", email: "test@example.com",
  role: "AUTHOR", image: null,
};

const mockPost = {
  id: "post-1", title: "Test Post", slug: "test-post",
  status: "PUBLISHED", viewCount: 0, likeCount: 0, commentCount: 0,
  publishedAt: new Date(), language: "EN", featured: false,
  author: { id: "user-1", name: "Test Author", image: null },
  category: null, tags: [],
};

describe("GET /api/posts", () => {
  beforeEach(() => {
    vi.mocked(db.post.findMany).mockResolvedValue([mockPost] as any);
    vi.mocked(db.post.count).mockResolvedValue(1);
  });

  it("returns posts list with pagination", async () => {
    const req = new NextRequest("http://localhost/api/posts");
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.items).toHaveLength(1);
    expect(body.data.total).toBe(1);
    expect(body.data.page).toBe(1);
  });

  it("respects page and limit query params", async () => {
    vi.mocked(db.post.findMany).mockResolvedValue([]);
    vi.mocked(db.post.count).mockResolvedValue(30);

    const req = new NextRequest("http://localhost/api/posts?page=2&limit=10");
    const res = await GET(req);
    const body = await res.json();

    expect(body.data.page).toBe(2);
    expect(body.data.limit).toBe(10);
    expect(db.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 10, take: 10 })
    );
  });

  it("caps limit at 50", async () => {
    const req = new NextRequest("http://localhost/api/posts?limit=200");
    await GET(req);

    expect(db.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 50 })
    );
  });

  it("filters by category slug", async () => {
    const req = new NextRequest("http://localhost/api/posts?category=tech");
    await GET(req);

    expect(db.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          category: { slug: "tech" },
        }),
      })
    );
  });
});

describe("POST /api/posts", () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(mockAuthor as any);
    vi.mocked(canWrite).mockReturnValue(true);
    vi.mocked(db.post.findUnique).mockResolvedValue(null); // no slug collision
    vi.mocked(db.post.create).mockResolvedValue({ id: "new-post", ...mockPost } as any);
  });

  it("creates a post when authenticated", async () => {
    const body = {
      title: "New Post", slug: "new-post", content: '{"type":"doc","content":[]}',
      language: "EN", status: "DRAFT", featured: false, tags: [],
    };
    const req = new NextRequest("http://localhost/api/posts", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.success).toBe(true);
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const req = new NextRequest("http://localhost/api/posts", {
      method: "POST",
      body: JSON.stringify({ title: "Post", slug: "post", content: "{}" }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 401 when user lacks write permission", async () => {
    vi.mocked(canWrite).mockReturnValue(false);

    const req = new NextRequest("http://localhost/api/posts", {
      method: "POST",
      body: JSON.stringify({ title: "Post", slug: "post", content: "{}" }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 422 for invalid data", async () => {
    const req = new NextRequest("http://localhost/api/posts", {
      method: "POST",
      body: JSON.stringify({ title: "", slug: "invalid slug" }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(422);
  });
});
