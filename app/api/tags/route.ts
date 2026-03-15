// app/api/tags/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

const schema = z.object({
  name:   z.string().min(1).max(60),
  nameBn: z.string().max(60).optional().nullable(),
  slug:   z.string().min(1).max(80),
});

export async function GET() {
  const tags = await db.tag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ success: true, data: tags });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN","EDITOR"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const data = schema.parse(await req.json());
    const tag = await db.tag.create({ data });
    return NextResponse.json({ success: true, data: tag }, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ success: false, error: "Tag already exists" }, { status: 409 });
    }
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
