// app/api/newsletter/subscribe/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { randomBytes } from "crypto";

const schema = z.object({
  email: z.string().email(),
  name: z.string().max(80).optional(),
  locale: z.enum(["en", "bn"]).default("en"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const token = randomBytes(32).toString("hex");

    const subscriber = await db.newsletter.upsert({
      where: { email: data.email },
      update: { token },
      create: {
        email: data.email,
        name: data.name,
        locale: data.locale,
        token,
        confirmed: false,
      },
    });

    // TODO: Send confirmation email via Resend
    // await sendConfirmationEmail(data.email, token);

    return NextResponse.json({
      success: true,
      message: "Please check your email to confirm your subscription.",
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: "Invalid email" }, { status: 422 });
    }
    return NextResponse.json({ success: false, error: "Failed to subscribe" }, { status: 500 });
  }
}
