// app/sitemap.ts
import type { MetadataRoute } from "next";
import { db } from "@/lib/db/client";
import { siteConfig } from "@/config/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;

  // Posts
  const posts = await db.post.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true, publishedAt: true },
    orderBy: { publishedAt: "desc" },
  });

  // Categories
  const categories = await db.category.findMany({
    select: { slug: true, updatedAt: true },
  });

  // Tags
  const tags = await db.tag.findMany({
    select: { slug: true },
    take: 100,
  });

  const postUrls: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${base}/post/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryUrls: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${base}/category/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "daily",
    priority: 0.6,
  }));

  const tagUrls: MetadataRoute.Sitemap = tags.map((t) => ({
    url: `${base}/tag/${t.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.4,
  }));

  return [
    { url: base, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/search`, changeFrequency: "weekly", priority: 0.5 },
    ...categoryUrls,
    ...postUrls,
    ...tagUrls,
  ];
}
