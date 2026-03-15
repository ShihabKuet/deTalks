// tests/unit/api/comments.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/comments/route";
import { NextRequest } from "next/server";
import { db } from "@/lib/db/client";

vi.mock("@/lib/auth/helpers", () => ({
  getCurrentUser: vi.fn(),
}));

import { getCurrentUser } from "@/lib/auth/helpers";

const mockComment = {
  id: "cmt-1", content: "Great post!", status: "APPROVED",
  postId: "post-1", authorId: "user-1", parentId: null,
  guestName: null, guestEmail: null, ipAddress: "127.0.0.1",
  createdAt: new Date(), updatedAt: new Date(),
  author: { id: "user-1", name: "Tester", image: null },
  replies: [], _count: { likes: 0 },
};

describe("GET /api/comments", () => {
  beforeEach(() => {
    vi.mocked(db.comment.findMany).mockResolvedValue([mockComment] as any);
  });

  it("returns approved comments for a post", async () => {
    const req = new NextRequest("http://localhost/api/comments?postId=post-1");
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(1);
  });

  it("returns 400 without postId", async () => {
    const req = new NextRequest("http://localhost/api/comments");
    const res = await GET(req);
    expect(res.status).toBe(400);
  });

  it("queries only top-level approved comments", async () => {
    const req = new NextRequest("http://localhost/api/comments?postId=post-1");
    await GET(req);

    expect(db.comment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { postId: "post-1", status: "APPROVED", parentId: null },
      })
    );
  });
});

describe("POST /api/comments", () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    vi.mocked(db.comment.create).mockResolvedValue({ ...mockComment, status: "PENDING" } as any);
    vi.mocked(db.post.update).mockResolvedValue({} as any);
  });

  it("allows guest comments with name", async () => {
    const req = new NextRequest("http://localhost/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "1.2.3.4" },
      body: JSON.stringify({ postId: "post-1", content: "Nice post!", guestName: "Visitor" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.pending).toBe(true); // guest comments are pending
  });

  it("rejects guest comment without name", async () => {
    const req = new NextRequest("http://localhost/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: "post-1", content: "Nice!" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("auto-approves comments from logged-in users", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "user-1", name: "Tester", email: "t@t.com", role: "READER" as any,
    });
    vi.mocked(db.comment.create).mockResolvedValue({ ...mockComment, status: "APPROVED" } as any);

    const req = new NextRequest("http://localhost/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: "post-1", content: "Auto approved!" }),
    });
    const res = await POST(req);
    const body = await res.json();
    expect(body.pending).toBe(false);
  });

  it("returns 422 for content over 2000 chars", async () => {
    const req = new NextRequest("http://localhost/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: "post-1", content: "x".repeat(2001), guestName: "Test" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(422);
  });
});
