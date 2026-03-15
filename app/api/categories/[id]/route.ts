// app/api/categories/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

const patchSchema = z.object({
  name:        z.string().min(1).max(80).optional(),
  nameBn:      z.string().max(80).optional().nullable(),
  slug:        z.string().min(1).max(100).optional(),
  description: z.string().max(400).optional().nullable(),
  color:       z.string().optional().nullable(),
  icon:        z.string().optional().nullable(),
  order:       z.number().optional(),
});

function isAdminUser(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !isAdminUser(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const data = patchSchema.parse(await req.json());
    const cat = await db.category.update({ where: { id: params.id }, data });
    return NextResponse.json({ success: true, data: cat });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || !isAdminUser(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  // Unlink posts before deleting
  await db.post.updateMany({ where: { categoryId: params.id }, data: { categoryId: null } });
  await db.category.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
