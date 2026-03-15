// app/(public)/bookmarks/page.tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";
import { db } from "@/lib/db/client";
import { PostGrid } from "@/components/blog/PostGrid";
import { BookmarkIcon } from "lucide-react";

export const metadata: Metadata = { title: "My Bookmarks" };

export default async function BookmarksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin?callbackUrl=/bookmarks");

  const bookmarks = await db.bookmark.findMany({
    where: { userId: user.id },
    include: {
      post: {
        select: {
          id: true, title: true, titleBn: true, slug: true,
          excerpt: true, excerptBn: true, coverImage: true,
          language: true, status: true, featured: true,
          readingTime: true, viewCount: true, likeCount: true,
          commentCount: true, publishedAt: true,
          author:   { select: { id: true, name: true, image: true } },
          category: { select: { id: true, name: true, nameBn: true, slug: true, color: true } },
          tags:     { select: { tag: { select: { id: true, name: true, slug: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const posts = bookmarks
    .map((b) => b.post)
    .filter((p) => p.status === "PUBLISHED");

  return (
    <div className="container-blog py-12">
      <div className="flex items-center gap-3 mb-8">
        <BookmarkIcon className="w-6 h-6 text-sky-500" />
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-zinc-50">
            My Bookmarks
          </h1>
          <p className="text-sm text-gray-400 dark:text-zinc-500 mt-0.5">
            {posts.length} saved {posts.length === 1 ? "post" : "posts"}
          </p>
        </div>
      </div>

      {posts.length > 0 ? (
        <PostGrid posts={posts as any} />
      ) : (
        <div className="text-center py-24">
          <BookmarkIcon className="w-10 h-10 mx-auto mb-4 text-gray-200 dark:text-zinc-700" />
          <p className="text-lg font-medium text-gray-500 dark:text-zinc-400">No bookmarks yet</p>
          <p className="text-sm text-gray-400 dark:text-zinc-500 mt-1">
            Hit the bookmark icon on any post to save it here.
          </p>
        </div>
      )}
    </div>
  );
}
