// app/api/comments/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

const patchSchema = z.object({
  status: z.enum(["APPROVED", "PENDING", "SPAM", "DELETED"]).optional(),
  content: z.string().min(1).max(2000).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const isAdmin = ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(user.role as Role);

  const comment = await db.comment.findUnique({ where: { id: params.id } });
  if (!comment) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });

  // Non-admins can only edit their own comments
  if (!isAdmin && comment.authorId !== user.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const data = patchSchema.parse(await req.json());

    // Only admins can change status
    if (data.status && !isAdmin) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const updated = await db.comment.update({
      where: { id: params.id },
      data,
    });

    // Update post comment count if status changed
    if (data.status) {
      const wasApproved = comment.status === "APPROVED";
      const isNowApproved = data.status === "APPROVED";
      if (!wasApproved && isNowApproved) {
        await db.post.update({
          where: { id: comment.postId },
          data:  { commentCount: { increment: 1 } },
        });
      } else if (wasApproved && !isNowApproved) {
        await db.post.update({
          where: { id: comment.postId },
          data:  { commentCount: { decrement: 1 } },
        });
      }
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    }
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const comment = await db.comment.findUnique({ where: { id: params.id } });
  if (!comment) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });

  const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(user.role as Role);
  if (!isAdmin && comment.authorId !== user.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  await db.comment.delete({ where: { id: params.id } });

  if (comment.status === "APPROVED") {
    await db.post.update({
      where: { id: comment.postId },
      data:  { commentCount: { decrement: 1 } },
    });
  }

  return NextResponse.json({ success: true });
}
