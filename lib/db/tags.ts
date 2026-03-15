// lib/db/tags.ts
import { db } from "./client";
import { getCache, setCache, CACHE_KEYS, CACHE_TTL } from "@/lib/api/cache";

export async function getPopularTags(limit = 20) {
  const cached = await getCache<any[]>(CACHE_KEYS.tags());
  if (cached) return cached;

  const tags = await db.tag.findMany({
    include: {
      _count: { select: { posts: { where: { post: { status: "PUBLISHED" } } } } },
    },
    orderBy: { posts: { _count: "desc" } },
    take:    limit,
  });

  await setCache(CACHE_KEYS.tags(), tags, CACHE_TTL.LONG);
  return tags;
}

export async function getTagBySlug(slug: string) {
  return db.tag.findUnique({
    where: { slug },
    include: {
      _count: { select: { posts: { where: { post: { status: "PUBLISHED" } } } } },
    },
  });
}
