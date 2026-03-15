// app/api/categories/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

const schema = z.object({
  name:        z.string().min(1).max(80),
  nameBn:      z.string().max(80).optional().nullable(),
  slug:        z.string().min(1).max(100),
  description: z.string().max(400).optional().nullable(),
  color:       z.string().optional().nullable(),
  icon:        z.string().optional().nullable(),
  order:       z.number().optional(),
});

export async function GET() {
  const cats = await db.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { order: "asc" },
  });
  return NextResponse.json({ success: true, data: cats });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN", "ADMIN"].includes(user.role as Role)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const data = schema.parse(await req.json());
    const cat = await db.category.create({ data });
    return NextResponse.json({ success: true, data: cat }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
