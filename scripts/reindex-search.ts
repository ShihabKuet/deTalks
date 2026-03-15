// scripts/reindex-search.ts
/**
 * Rebuilds the Meilisearch index from scratch.
 *   npx tsx scripts/reindex-search.ts
 */
import { PrismaClient } from "@prisma/client";
import { indexPost, setupMeilisearchIndex } from "../lib/search/meilisearch";

const db = new PrismaClient();

async function main() {
  console.log("🔍 Reindexing all published posts...");

  await setupMeilisearchIndex();

  const posts = await db.post.findMany({
    where: { status: "PUBLISHED" },
    include: {
      author:   { select: { name: true } },
      category: { select: { name: true, color: true } },
      tags:     { include: { tag: true } },
    },
    orderBy: { publishedAt: "desc" },
  });

  console.log(`Found ${posts.length} published posts`);

  let indexed = 0;
  for (const post of posts) {
    await indexPost(post as any);
    indexed++;
    if (indexed % 10 === 0) process.stdout.write(`  ${indexed}/${posts.length}\r`);
  }

  console.log(`\n✅ Indexed ${indexed} posts`);
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
