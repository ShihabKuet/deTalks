// app/(public)/tag/[tag]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db/client";
import { getPublishedPosts } from "@/lib/db/posts";
import { PostGrid } from "@/components/blog/PostGrid";
import { Pagination } from "@/components/ui/Pagination";

interface PageProps {
  params: { tag: string };
  searchParams: { page?: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const tag = await db.tag.findUnique({ where: { slug: params.tag } });
  if (!tag) return { title: "Not Found" };
  return {
    title: `#${tag.name}`,
    description: `All posts tagged with #${tag.name}`,
  };
}

export default async function TagPage({ params, searchParams }: PageProps) {
  const tag = await db.tag.findUnique({
    where: { slug: params.tag },
    include: { _count: { select: { posts: true } } },
  });
  if (!tag) notFound();

  const page = Number(searchParams.page ?? 1);
  const posts = await getPublishedPosts({ tag: params.tag, page, limit: 12 });

  return (
    <div>
      {/* Tag hero */}
      <section className="py-14 border-b border-gray-100 dark:border-zinc-800">
        <div className="container-narrow text-center">
          <div className="inline-block px-4 py-1.5 rounded-full bg-gray-100 dark:bg-zinc-800 text-sm font-mono text-gray-600 dark:text-zinc-400 mb-5">
            #{tag.slug}
          </div>
          <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-2">
            {tag.name}
          </h1>
          {tag.nameBn && (
            <p className="font-bengali text-xl text-gray-500 dark:text-zinc-400 mb-3">{tag.nameBn}</p>
          )}
          <p className="text-sm text-gray-400 dark:text-zinc-500">
            {tag._count.posts} {tag._count.posts === 1 ? "post" : "posts"}
          </p>
        </div>
      </section>

      {/* Posts */}
      <section className="container-blog py-12">
        {posts.items.length > 0 ? (
          <>
            <PostGrid posts={posts.items as any} />
            <Pagination page={page} totalPages={posts.totalPages} basePath={`/tag/${params.tag}`} />
          </>
        ) : (
          <div className="text-center py-24 text-gray-400 dark:text-zinc-600">
            <p className="text-lg">No posts with this tag yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}
