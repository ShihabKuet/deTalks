// app/api/analytics/view/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";

const schema = z.object({
  postId:  z.string(),
  country: z.string().optional(),
  device:  z.enum(["mobile", "tablet", "desktop"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Upsert daily analytics row
    await db.$transaction([
      db.postAnalytics.upsert({
        where: {
          // Composite unique: use a workaround since Prisma requires @unique
          id: `${data.postId}_${today.toISOString().slice(0, 10)}_${data.device ?? "unknown"}_${data.country ?? "unknown"}`.slice(0, 50),
        },
        create: {
          postId:  data.postId,
          date:    today,
          views:   1,
          unique:  1,
          country: data.country,
          device:  data.device,
        },
        update: {
          views:  { increment: 1 },
        },
      }),
      db.post.update({
        where: { id: data.postId },
        data:  { viewCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
