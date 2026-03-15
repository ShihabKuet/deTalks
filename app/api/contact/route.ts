// app/api/contact/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/lib/email/send";
import { siteConfig } from "@/config/site";

const schema = z.object({
  name:    z.string().min(1).max(80),
  email:   z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(10).max(5000),
});

export async function POST(req: NextRequest) {
  try {
    const data = schema.parse(await req.json());

    // Send to blog owner
    const adminEmail = process.env.CONTACT_EMAIL ?? process.env.EMAIL_FROM ?? "";
    if (adminEmail) {
      const { createElement } = await import("react");
      const { Section, Text, Hr, Heading } = await import("@react-email/components");
      const { BaseLayout } = await import("@/emails/BaseLayout");

      const template = createElement(
        BaseLayout,
        { preview: `Contact: ${data.subject}` },
        createElement(Heading, { style: { fontSize: "20px", color: "#0f172a" } }, `Contact: ${data.subject}`),
        createElement(Section, { style: { background: "#f8fafc", borderRadius: "8px", padding: "16px", margin: "16px 0" } },
          createElement(Text, { style: { margin: "0 0 4px", fontSize: "14px", color: "#64748b" } }, `From: ${data.name} <${data.email}>`),
        ),
        createElement(Hr, { style: { borderColor: "#e2e8f0" } }),
        createElement(Text, { style: { fontSize: "15px", color: "#334155", lineHeight: "1.7" } }, data.message),
      );

      await sendEmail({
        to:       adminEmail,
        subject:  `[Contact] ${data.subject}`,
        template: template as any,
        replyTo:  data.email,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Failed to send" }, { status: 500 });
  }
}
