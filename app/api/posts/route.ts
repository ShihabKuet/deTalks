// app/api/posts/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import { canWrite } from "@/lib/auth/helpers";
import { createSlug, getReadingTime } from "@/lib/utils";
import { invalidateCache, CACHE_KEYS } from "@/lib/api/cache";
import type { Role } from "@/types/user";

const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  titleBn: z.string().max(200).optional(),
  slug: z.string().min(1).max(220),
  excerpt: z.string().max(400).optional(),
  excerptBn: z.string().max(400).optional(),
  content: z.string(),
  contentBn: z.string().optional(),
  coverImage: z.string().optional(),
  language: z.enum(["EN", "BN", "BOTH"]).default("EN"),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false),
  categoryId: z.string().optional(),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords: z.string().optional(),
  tags: z.array(z.string()).default([]),
  publishedAt: z.string().optional(),
});

// GET /api/posts — paginated public list
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page") ?? 1);
    const limit = Math.min(Number(searchParams.get("limit") ?? 12), 50);
    const category = searchParams.get("category") ?? undefined;
    const tag = searchParams.get("tag") ?? undefined;
    const language = searchParams.get("language") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const sortBy = (searchParams.get("sortBy") ?? "latest") as any;

    const where = {
      status: "PUBLISHED" as const,
      ...(category && { category: { slug: category } }),
      ...(tag && { tags: { some: { tag: { slug: tag } } } }),
      ...(language && { language: language as any }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" as const } },
          { excerpt: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const orderBy = {
      latest: { publishedAt: "desc" as const },
      oldest: { publishedAt: "asc" as const },
      popular: { viewCount: "desc" as const },
      trending: { likeCount: "desc" as const },
    }[sortBy] ?? { publishedAt: "desc" as const };

    const [posts, total] = await Promise.all([
      db.post.findMany({
        where,
        select: {
          id: true, title: true, titleBn: true, slug: true,
          excerpt: true, excerptBn: true, coverImage: true,
          language: true, status: true, featured: true,
          readingTime: true, viewCount: true, likeCount: true,
          commentCount: true, publishedAt: true,
          author: { select: { id: true, name: true, image: true } },
          category: { select: { id: true, name: true, nameBn: true, slug: true, color: true } },
          tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.post.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        items: posts,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to fetch posts" }, { status: 500 });
  }
}

// POST /api/posts — create post (auth required)
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !canWrite(user.role as Role)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const data = createPostSchema.parse(body);

    // Ensure slug is unique
    const existing = await db.post.findUnique({ where: { slug: data.slug } });
    if (existing) {
      data.slug = `${data.slug}-${Date.now()}`;
    }

    const readingTime = data.content ? getReadingTime(data.content) : 1;
    const publishedAt = data.status === "PUBLISHED"
      ? (data.publishedAt ? new Date(data.publishedAt) : new Date())
      : data.publishedAt ? new Date(data.publishedAt) : null;

    const post = await db.post.create({
      data: {
        title: data.title,
        titleBn: data.titleBn,
        slug: data.slug,
        excerpt: data.excerpt,
        excerptBn: data.excerptBn,
        content: data.content,
        contentBn: data.contentBn,
        coverImage: data.coverImage,
        language: data.language,
        status: data.status,
        featured: data.featured,
        categoryId: data.categoryId || null,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        seoKeywords: data.seoKeywords,
        readingTime,
        authorId: user.id,
        publishedAt,
        tags: {
          create: data.tags.map((tagId) => ({ tagId })),
        },
      },
    });

    // Invalidate relevant caches
    await Promise.all([
      invalidateCache(CACHE_KEYS.featuredPosts()),
      invalidateCache(`${CACHE_KEYS.postsList(1)}`),
    ]);

    return NextResponse.json({ success: true, data: post }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    }
    return NextResponse.json({ success: false, error: "Failed to create post" }, { status: 500 });
  }
}
