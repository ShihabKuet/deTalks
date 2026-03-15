// lib/email/send.ts
import { Resend } from "resend";
import { render } from "@react-email/render";
import type { ReactElement } from "react";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM   = process.env.EMAIL_FROM ?? "Blog <noreply@yourdomain.com>";

interface SendOptions {
  to:       string | string[];
  subject:  string;
  template: ReactElement;
  replyTo?: string;
}

export async function sendEmail({ to, subject, template, replyTo }: SendOptions) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[Email] RESEND_API_KEY not set — skipping email send");
    return { success: false, error: "Email not configured" };
  }

  try {
    const html = await render(template);
    const text = await render(template, { plainText: true });

    const result = await resend.emails.send({
      from:     FROM,
      to:       Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
      ...(replyTo && { replyTo }),
    });

    return { success: true, id: result.data?.id };
  } catch (err: any) {
    console.error("[Email] Send failed:", err.message);
    return { success: false, error: err.message };
  }
}

// ── Helper functions ───────────────────────────────────────────────────────

export async function sendNewsletterConfirmation(
  email: string,
  token: string,
  name?: string | null
) {
  const { NewsletterConfirmationEmail } = await import("@/emails/NewsletterConfirmation");
  const confirmUrl = `${process.env.NEXT_PUBLIC_APP_URL}/newsletter/confirm?token=${token}`;

  return sendEmail({
    to:       email,
    subject:  "Confirm your newsletter subscription",
    template: NewsletterConfirmationEmail({ name: name ?? undefined, confirmUrl }),
  });
}

export async function sendNewPostNotification(
  subscribers: Array<{ email: string; name?: string | null }>,
  post: {
    title: string; titleBn?: string | null; excerpt?: string | null;
    slug: string; coverImage?: string | null; readingTime?: number | null;
    author: { name?: string | null; image?: string | null };
    category?: { name: string; color?: string | null } | null;
  }
) {
  const { NewPostNotificationEmail } = await import("@/emails/NewPostNotification");

  // Send in batches of 50 to avoid rate limits
  const batchSize = 50;
  const results   = [];

  for (let i = 0; i < subscribers.length; i += batchSize) {
    const batch = subscribers.slice(i, i + batchSize);
    const sends = batch.map(({ email }) =>
      sendEmail({
        to:       email,
        subject:  `New post: ${post.title}`,
        template: NewPostNotificationEmail({
          post,
          unsubscribeUrl: `${process.env.NEXT_PUBLIC_APP_URL}/newsletter/unsubscribe`,
        }),
      })
    );
    results.push(...(await Promise.allSettled(sends)));
    // Small delay between batches
    if (i + batchSize < subscribers.length) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  const sent   = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;
  return { sent, failed };
}

export async function sendCommentReplyNotification(
  email: string,
  data: {
    replierName:     string;
    replyContent:    string;
    postTitle:       string;
    postSlug:        string;
    originalComment: string;
  }
) {
  const { CommentReplyEmail } = await import("@/emails/CommentReplyNotification");

  return sendEmail({
    to:       email,
    subject:  `${data.replierName} replied to your comment`,
    template: CommentReplyEmail(data),
  });
}
