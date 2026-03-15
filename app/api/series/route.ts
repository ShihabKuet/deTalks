// app/api/series/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

const schema = z.object({
  title:       z.string().min(1).max(200),
  titleBn:     z.string().max(200).optional().nullable(),
  slug:        z.string().min(1).max(220).regex(/^[a-z0-9-]+$/),
  description: z.string().max(600).optional().nullable(),
  coverImage:  z.string().url().optional().nullable(),
});

export async function GET() {
  const series = await db.series.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, data: series });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN","EDITOR","AUTHOR"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  try {
    const data = schema.parse(await req.json());
    const series = await db.series.create({ data });
    return NextResponse.json({ success: true, data: series }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
