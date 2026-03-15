// app/api/newsletter/unsubscribe/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const { email } = schema.parse(await req.json());

    // Delete the subscriber record entirely
    await db.newsletter.deleteMany({ where: { email } });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: "Invalid email" }, { status: 422 });
    }
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}

// Unsubscribe via GET link (e.g. from email footer)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const token = searchParams.get("token");

  if (!email && !token) {
    return NextResponse.redirect(
      new URL("/newsletter/unsubscribe", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  if (email) {
    await db.newsletter.deleteMany({ where: { email } });
  } else if (token) {
    await db.newsletter.deleteMany({ where: { token } });
  }

  return NextResponse.redirect(
    new URL("/newsletter/unsubscribe?done=1", process.env.NEXT_PUBLIC_APP_URL!)
  );
}
