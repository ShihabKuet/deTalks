// app/api/posts/[id]/like/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  const ip   = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";

  try {
    // Prevent duplicate likes (by userId or IP)
    const existing = await db.like.findFirst({
      where: {
        postId: params.id,
        OR: [
          ...(user ? [{ userId: user.id }] : []),
          { ipAddress: ip, userId: null },
        ],
      },
    });

    if (existing) {
      return NextResponse.json({ success: false, error: "Already liked" }, { status: 409 });
    }

    await db.$transaction([
      db.like.create({
        data: { postId: params.id, userId: user?.id ?? null, ipAddress: ip },
      }),
      db.post.update({
        where: { id: params.id },
        data:  { likeCount: { increment: 1 } },
      }),
    ]);

    const post = await db.post.findUnique({
      where: { id: params.id },
      select: { likeCount: true },
    });

    return NextResponse.json({ success: true, likeCount: post?.likeCount ?? 0 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to like" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  await db.$transaction([
    db.like.deleteMany({ where: { postId: params.id, userId: user.id } }),
    db.post.update({ where: { id: params.id }, data: { likeCount: { decrement: 1 } } }),
  ]);

  return NextResponse.json({ success: true });
}
