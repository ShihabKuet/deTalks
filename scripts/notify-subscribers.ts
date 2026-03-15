// scripts/notify-subscribers.ts
/**
 * Run after publishing a post:
 *   npx tsx scripts/notify-subscribers.ts <post-slug>
 */
import { PrismaClient } from "@prisma/client";
import { sendNewPostNotification } from "../lib/email/send";

const db = new PrismaClient();

async function main() {
  const slug = process.argv[2];
  if (!slug) {
    console.error("Usage: npx tsx scripts/notify-subscribers.ts <post-slug>");
    process.exit(1);
  }

  // Get post
  const post = await db.post.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author:   { select: { name: true, image: true } },
      category: { select: { name: true, color: true } },
    },
  });

  if (!post) {
    console.error(`Post not found: ${slug}`);
    process.exit(1);
  }

  console.log(`📮 Notifying subscribers about: "${post.title}"`);

  // Get confirmed subscribers for the post's language
  const subscribers = await db.newsletter.findMany({
    where: {
      confirmed: true,
      OR: [
        { locale: "en" },
        ...(post.language === "BN" || post.language === "BOTH" ? [{ locale: "bn" }] : []),
      ],
    },
    select: { email: true, name: true },
  });

  if (subscribers.length === 0) {
    console.log("No confirmed subscribers found.");
    return;
  }

  console.log(`Sending to ${subscribers.length} subscribers...`);

  const { sent, failed } = await sendNewPostNotification(subscribers, post as any);

  console.log(`✅ Sent: ${sent} | ❌ Failed: ${failed}`);
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
