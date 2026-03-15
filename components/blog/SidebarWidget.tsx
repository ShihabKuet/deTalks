// components/blog/SidebarWidget.tsx
import Link from "next/link";
import { db } from "@/lib/db/client";
import { TrendingUpIcon, TagIcon } from "lucide-react";
import { PostCard } from "./PostCard";

export async function SidebarWidget() {
  const [popular, tags] = await Promise.all([
    db.post.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true, title: true, titleBn: true, slug: true, excerpt: true, excerptBn: true,
        coverImage: true, language: true, status: true, featured: true,
        readingTime: true, viewCount: true, likeCount: true, commentCount: true, publishedAt: true,
        author: { select: { id: true, name: true, image: true } },
        category: { select: { id: true, name: true, nameBn: true, slug: true, color: true } },
        tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
      },
      orderBy: { viewCount: "desc" },
      take: 4,
    }),
    db.tag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { posts: { _count: "desc" } },
      take: 20,
    }),
  ]);

  return (
    <>
      {/* Popular posts */}
      {popular.length > 0 && (
        <div className="card-base p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-zinc-200 mb-4">
            <TrendingUpIcon className="w-4 h-4 text-sky-500" />
            Popular Posts
          </h3>
          <div className="space-y-4">
            {popular.map((post) => (
              <PostCard key={post.id} post={post as any} variant="compact" />
            ))}
          </div>
        </div>
      )}

      {/* Tags cloud */}
      {tags.length > 0 && (
        <div className="card-base p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-zinc-200 mb-4">
            <TagIcon className="w-4 h-4 text-sky-500" />
            Topics
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Link key={tag.id} href={`/tag/${tag.slug}`} className="tag-pill text-xs">
                #{tag.name}
                <span className="ml-1 text-gray-300 dark:text-zinc-600">{tag._count.posts}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
