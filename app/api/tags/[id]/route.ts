// app/api/tags/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN","EDITOR"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  const schema = z.object({
    name:   z.string().min(1).max(60).optional(),
    nameBn: z.string().max(60).optional().nullable(),
    slug:   z.string().min(1).max(80).optional(),
  });
  try {
    const data = schema.parse(await req.json());
    const tag = await db.tag.update({ where: { id: params.id }, data });
    return NextResponse.json({ success: true, data: tag });
  } catch {
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  await db.postTag.deleteMany({ where: { tagId: params.id } });
  await db.tag.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
