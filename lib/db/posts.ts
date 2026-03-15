// lib/db/posts.ts
import { db } from "./client";
import type { PostsFilter, PostListItem } from "@/types/post";

const POST_SELECT = {
  id: true,
  title: true,
  titleBn: true,
  slug: true,
  excerpt: true,
  excerptBn: true,
  coverImage: true,
  language: true,
  status: true,
  featured: true,
  readingTime: true,
  viewCount: true,
  likeCount: true,
  commentCount: true,
  publishedAt: true,
  author: {
    select: { id: true, name: true, image: true },
  },
  category: {
    select: { id: true, name: true, nameBn: true, slug: true, color: true },
  },
  tags: {
    select: {
      tag: { select: { id: true, name: true, slug: true } },
    },
  },
} as const;

export async function getPublishedPosts(filter: PostsFilter = {}) {
  const {
    category,
    tag,
    author,
    language,
    search,
    sortBy = "latest",
    page = 1,
    limit = 12,
  } = filter;

  const where = {
    status: "PUBLISHED" as const,
    ...(category && { category: { slug: category } }),
    ...(tag && { tags: { some: { tag: { slug: tag } } } }),
    ...(author && { authorId: author }),
    ...(language && { language }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" as const } },
        { titleBn: { contains: search, mode: "insensitive" as const } },
        { excerpt: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const orderBy = {
    latest: { publishedAt: "desc" as const },
    oldest: { publishedAt: "asc" as const },
    popular: { viewCount: "desc" as const },
    trending: { likeCount: "desc" as const },
  }[sortBy];

  const [posts, total] = await Promise.all([
    db.post.findMany({
      where,
      select: POST_SELECT,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.post.count({ where }),
  ]);

  return {
    items: posts as unknown as PostListItem[],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
}

export async function getPostBySlug(slug: string) {
  return db.post.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: {
        select: { id: true, name: true, image: true, bio: true },
      },
      category: true,
      tags: { include: { tag: true } },
      series: true,
      _count: { select: { comments: true, likes: true } },
    },
  });
}

export async function getFeaturedPosts(limit = 5) {
  return db.post.findMany({
    where: { status: "PUBLISHED", featured: true },
    select: POST_SELECT,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

export async function getRelatedPosts(postId: string, categoryId: string | null, limit = 4) {
  return db.post.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: postId },
      ...(categoryId && { categoryId }),
    },
    select: POST_SELECT,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

export async function incrementPostView(slug: string) {
  return db.post.update({
    where: { slug },
    data: { viewCount: { increment: 1 } },
  });
}

export async function getAdminPosts(filter: PostsFilter = {}) {
  const { search, page = 1, limit = 20 } = filter;

  const where = {
    ...(filter.status && { status: filter.status }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" as const } },
        { slug: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const [posts, total] = await Promise.all([
    db.post.findMany({
      where,
      include: {
        author: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.post.count({ where }),
  ]);

  return {
    items: posts,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1,
  };
}
