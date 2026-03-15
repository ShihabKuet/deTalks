// app/api/series/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN","EDITOR"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  // Unlink posts from series
  await db.post.updateMany({
    where: { seriesId: params.id },
    data:  { seriesId: null, seriesOrder: null },
  });
  await db.series.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN","EDITOR","AUTHOR"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const data = await req.json();
  const series = await db.series.update({ where: { id: params.id }, data });
  return NextResponse.json({ success: true, data: series });
}
