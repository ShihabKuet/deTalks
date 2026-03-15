// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import { siteConfig } from "../config/site";

const db = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database…");

  // Seed categories
  for (const [i, cat] of siteConfig.categories.entries()) {
    await db.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        nameBn: cat.nameBn,
        slug: cat.slug,
        color: cat.color,
        icon: cat.icon,
        order: i,
      },
    });
    console.log(`  ✓ Category: ${cat.name}`);
  }

  // Seed default tags
  const defaultTags = [
    { name: "JavaScript", slug: "javascript" },
    { name: "TypeScript", slug: "typescript" },
    { name: "React",      slug: "react" },
    { name: "Next.js",    slug: "nextjs" },
    { name: "Python",     slug: "python" },
    { name: "Database",   slug: "database" },
    { name: "CSS",        slug: "css" },
    { name: "Tutorial",   slug: "tutorial" },
    { name: "Opinion",    slug: "opinion" },
    { name: "Productivity", slug: "productivity" },
    { name: "Open Source",  slug: "open-source" },
    { name: "বাংলা",    slug: "bangla" },
    { name: "কবিতা",    slug: "kobita" },
    { name: "গল্প",     slug: "golpo" },
  ];

  for (const tag of defaultTags) {
    await db.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    });
  }
  console.log(`  ✓ ${defaultTags.length} tags seeded`);

  // Seed site settings
  const settings = [
    { key: "site_title",       value: siteConfig.name,        description: "Site title" },
    { key: "site_description", value: siteConfig.description, description: "Site description" },
    { key: "posts_per_page",   value: "12",                   description: "Posts per page" },
    { key: "comments_moderation", value: "true",              description: "Moderate comments before publishing" },
    { key: "allow_guest_comments", value: "true",             description: "Allow guest comments" },
  ];

  for (const s of settings) {
    await db.siteSettings.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }
  console.log(`  ✓ ${settings.length} settings seeded`);

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
