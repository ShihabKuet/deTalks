// app/api/posts/[id]/bookmark/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  try {
    await db.bookmark.upsert({
      where:  { postId_userId: { postId: params.id, userId: user.id } },
      create: { postId: params.id, userId: user.id },
      update: {},
    });
    return NextResponse.json({ success: true, bookmarked: true });
  } catch {
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  await db.bookmark.deleteMany({
    where: { postId: params.id, userId: user.id },
  });

  return NextResponse.json({ success: true, bookmarked: false });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: true, bookmarked: false });

  const bookmark = await db.bookmark.findUnique({
    where: { postId_userId: { postId: params.id, userId: user.id } },
  });

  return NextResponse.json({ success: true, bookmarked: !!bookmark });
}
