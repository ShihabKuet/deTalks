// lib/db/categories.ts
import { db } from "./client";
import { getCache, setCache, CACHE_KEYS, CACHE_TTL } from "@/lib/api/cache";

export async function getAllCategories() {
  const cached = await getCache<any[]>(CACHE_KEYS.categories());
  if (cached) return cached;

  const cats = await db.category.findMany({
    include: {
      _count: { select: { posts: { where: { status: "PUBLISHED" } } } },
    },
    orderBy: { order: "asc" },
  });

  await setCache(CACHE_KEYS.categories(), cats, CACHE_TTL.LONG);
  return cats;
}

export async function getCategoryBySlug(slug: string) {
  return db.category.findUnique({
    where: { slug },
    include: {
      _count: { select: { posts: { where: { status: "PUBLISHED" } } } },
    },
  });
}
