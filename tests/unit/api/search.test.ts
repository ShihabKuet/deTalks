// tests/unit/api/search.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "@/app/api/search/route";
import { NextRequest } from "next/server";
import { db } from "@/lib/db/client";

const mockResults = [
  {
    id: "post-1", title: "TypeScript Generics", slug: "ts-generics",
    excerpt: "Learn about TypeScript generics",
    category: { name: "Technical", color: "#6366f1" },
  },
];

describe("GET /api/search", () => {
  beforeEach(() => {
    vi.mocked(db.post.findMany).mockResolvedValue(mockResults as any);
  });

  it("returns results for valid query", async () => {
    const req = new NextRequest("http://localhost/api/search?q=typescript");
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toHaveLength(1);
  });

  it("returns empty array for query under 2 chars", async () => {
    const req = new NextRequest("http://localhost/api/search?q=a");
    const res = await GET(req);
    const body = await res.json();

    expect(body.data).toHaveLength(0);
    expect(db.post.findMany).not.toHaveBeenCalled();
  });

  it("returns empty array for missing query", async () => {
    const req = new NextRequest("http://localhost/api/search");
    const res = await GET(req);
    const body = await res.json();

    expect(body.data).toHaveLength(0);
  });

  it("respects limit param", async () => {
    const req = new NextRequest("http://localhost/api/search?q=hello&limit=3");
    await GET(req);

    expect(db.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 3 })
    );
  });

  it("caps limit at 20", async () => {
    const req = new NextRequest("http://localhost/api/search?q=hello&limit=50");
    await GET(req);

    expect(db.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 20 })
    );
  });

  it("searches title, titleBn, excerpt, and tags", async () => {
    const req = new NextRequest("http://localhost/api/search?q=react");
    await GET(req);

    const call = vi.mocked(db.post.findMany).mock.calls[0][0] as any;
    expect(call.where.OR).toBeDefined();
    expect(call.where.OR.length).toBeGreaterThanOrEqual(3);
  });
});
