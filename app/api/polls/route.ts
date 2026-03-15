// app/api/polls/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

const createPollSchema = z.object({
  question: z.string().min(1).max(300),
  postId:   z.string().cuid().optional(),
  options:  z.array(z.string().min(1).max(200)).min(2).max(8),
  endsAt:   z.string().datetime().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !["SUPER_ADMIN","ADMIN","EDITOR","AUTHOR"].includes(user.role as string)) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const data = createPollSchema.parse(await req.json());
    const poll = await db.poll.create({
      data: {
        question: data.question,
        postId:   data.postId,
        endsAt:   data.endsAt ? new Date(data.endsAt) : null,
        options:  {
          create: data.options.map((text, i) => ({ text, order: i })),
        },
      },
      include: { options: { orderBy: { order: "asc" } } },
    });
    return NextResponse.json({ success: true, data: poll }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}
