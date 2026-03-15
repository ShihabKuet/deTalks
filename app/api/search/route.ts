// app/api/search/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const limit = Math.min(Number(searchParams.get("limit") ?? 6), 20);

  if (!q || q.length < 2) {
    return NextResponse.json({ success: true, data: [] });
  }

  const posts = await db.post.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { title:    { contains: q, mode: "insensitive" } },
        { titleBn:  { contains: q, mode: "insensitive" } },
        { excerpt:  { contains: q, mode: "insensitive" } },
        { seoKeywords: { contains: q, mode: "insensitive" } },
        { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
      ],
    },
    select: {
      id: true, title: true, slug: true, excerpt: true,
      category: { select: { name: true, color: true } },
    },
    take: limit,
    orderBy: { viewCount: "desc" },
  });

  return NextResponse.json({ success: true, data: posts });
}
