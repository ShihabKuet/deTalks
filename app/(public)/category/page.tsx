// app/(public)/category/[category]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db/client";
import { getPublishedPosts } from "@/lib/db/posts";
import { PostGrid } from "@/components/blog/PostGrid";
import { Pagination } from "@/components/ui/Pagination";
import { CategoryHero } from "@/components/blog/CategoryHero";

interface PageProps {
  params: { category: string };
  searchParams: { page?: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const category = await db.category.findUnique({ where: { slug: params.category } });
  if (!category) return { title: "Not Found" };
  return {
    title: category.name,
    description: category.description ?? `Posts in ${category.name}`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const category = await db.category.findUnique({
    where: { slug: params.category },
    include: { _count: { select: { posts: true } } },
  });
  if (!category) notFound();

  const page = Number(searchParams.page ?? 1);
  const posts = await getPublishedPosts({ category: params.category, page, limit: 12 });

  return (
    <div>
      <CategoryHero category={category as any} />
      <section className="container-blog py-12">
        {posts.items.length > 0 ? (
          <>
            <PostGrid posts={posts.items as any} />
            <Pagination
              page={page}
              totalPages={posts.totalPages}
              basePath={`/category/${params.category}`}
            />
          </>
        ) : (
          <div className="text-center py-24 text-gray-400 dark:text-zinc-600">
            <p className="text-lg">No posts yet in this category.</p>
          </div>
        )}
      </section>
    </div>
  );
}
