// app/api/comments/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

const commentSchema = z.object({
  postId: z.string(),
  parentId: z.string().optional(),
  content: z.string().min(1).max(2000),
  guestName: z.string().min(1).max(80).optional(),
  guestEmail: z.string().email().optional(),
});

// GET /api/comments?postId=xxx
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postId = searchParams.get("postId");
  if (!postId) return NextResponse.json({ success: false, error: "postId required" }, { status: 400 });

  const comments = await db.comment.findMany({
    where: { postId, status: "APPROVED", parentId: null },
    include: {
      author: { select: { id: true, name: true, image: true } },
      replies: {
        where: { status: "APPROVED" },
        include: {
          author: { select: { id: true, name: true, image: true } },
          _count: { select: { likes: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      _count: { select: { likes: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: comments });
}

// POST /api/comments
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const data = commentSchema.parse(body);

    // Guest must provide name
    if (!user && !data.guestName) {
      return NextResponse.json({ success: false, error: "Name required for guests" }, { status: 400 });
    }

    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown";

    // Auto-approve if logged in user
    const status = user ? "APPROVED" : "PENDING";

    const comment = await db.comment.create({
      data: {
        postId: data.postId,
        parentId: data.parentId,
        content: data.content,
        authorId: user?.id,
        guestName: !user ? data.guestName : null,
        guestEmail: !user ? data.guestEmail : null,
        status,
        ipAddress,
      },
      include: {
        author: { select: { id: true, name: true, image: true } },
      },
    });

    // Update comment count on post
    if (status === "APPROVED") {
      await db.post.update({
        where: { id: data.postId },
        data: { commentCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true, data: comment, pending: status === "PENDING" }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    }
    return NextResponse.json({ success: false, error: "Failed to post comment" }, { status: 500 });
  }
}
