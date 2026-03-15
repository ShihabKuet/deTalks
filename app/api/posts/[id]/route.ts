// app/api/posts/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import { getReadingTime } from "@/lib/utils";
import { invalidateCache, CACHE_KEYS } from "@/lib/api/cache";
import type { Role } from "@/types/user";

const updateSchema = z.object({
  title:          z.string().min(1).max(200).optional(),
  titleBn:        z.string().max(200).optional(),
  slug:           z.string().min(1).max(220).optional(),
  excerpt:        z.string().max(400).optional(),
  excerptBn:      z.string().max(400).optional(),
  content:        z.string().optional(),
  contentBn:      z.string().optional(),
  coverImage:     z.string().optional(),
  language:       z.enum(["EN", "BN", "BOTH"]).optional(),
  status:         z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).optional(),
  featured:       z.boolean().optional(),
  categoryId:     z.string().optional().nullable(),
  seoTitle:       z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords:    z.string().optional(),
  tags:           z.array(z.string()).optional(),
  publishedAt:    z.string().optional().nullable(),
  seriesId:       z.string().optional().nullable(),
  seriesOrder:    z.number().optional().nullable(),
});

// GET /api/posts/[id]
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const post = await db.post.findUnique({
    where: { id: params.id },
    include: {
      author:   { select: { id: true, name: true, image: true } },
      category: true,
      tags:     { include: { tag: true } },
      series:   true,
    },
  });
  if (!post) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: post });
}

// PATCH /api/posts/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const post = await db.post.findUnique({ where: { id: params.id } });
  if (!post) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });

  // Authors can only edit their own posts
  const isAdmin = ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(user.role as string);
  if (!isAdmin && post.authorId !== user.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    // Handle publishedAt: set when newly publishing
    let publishedAt = post.publishedAt;
    if (data.status === "PUBLISHED" && post.status !== "PUBLISHED") {
      publishedAt = data.publishedAt ? new Date(data.publishedAt) : new Date();
    } else if (data.publishedAt) {
      publishedAt = new Date(data.publishedAt);
    }

    // Reading time update when content changes
    const readingTime = data.content ? getReadingTime(data.content) : post.readingTime;

    // Save revision before updating
    await db.postRevision.create({
      data: {
        postId:    params.id,
        title:     post.title,
        content:   post.content,
        createdBy: user.id,
      },
    });

    // Update tags if provided
    if (data.tags !== undefined) {
      await db.postTag.deleteMany({ where: { postId: params.id } });
      if (data.tags.length > 0) {
        await db.postTag.createMany({
          data: data.tags.map((tagId) => ({ postId: params.id, tagId })),
        });
      }
    }

    const { tags, ...updateData } = data;

    const updated = await db.post.update({
      where: { id: params.id },
      data: {
        ...updateData,
        readingTime,
        publishedAt,
        categoryId: data.categoryId === undefined ? post.categoryId : data.categoryId,
        seriesId:   data.seriesId   === undefined ? post.seriesId   : data.seriesId,
      },
    });

    // Bust caches
    await Promise.all([
      invalidateCache(CACHE_KEYS.postBySlug(updated.slug)),
      invalidateCache(CACHE_KEYS.featuredPosts()),
    ]);

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    }
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

// DELETE /api/posts/[id]
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const post = await db.post.findUnique({ where: { id: params.id } });
  if (!post) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });

  const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(user.role as string);
  if (!isAdmin && post.authorId !== user.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  await db.post.delete({ where: { id: params.id } });

  await Promise.all([
    invalidateCache(CACHE_KEYS.postBySlug(post.slug)),
    invalidateCache(CACHE_KEYS.featuredPosts()),
  ]);

  return NextResponse.json({ success: true });
}
