// app/(public)/search/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { getPublishedPosts } from "@/lib/db/posts";
import { PostGrid } from "@/components/blog/PostGrid";
import { Pagination } from "@/components/ui/Pagination";
import { SearchPageClient } from "@/components/blog/SearchPageClient";

interface PageProps {
  searchParams: {
    q?: string;
    page?: string;
    category?: string;
    language?: string;
    sortBy?: string;
  };
}

export function generateMetadata({ searchParams }: PageProps): Metadata {
  return {
    title: searchParams.q ? `Search: ${searchParams.q}` : "Search",
  };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const query = searchParams.q ?? "";
  const page = Number(searchParams.page ?? 1);

  const [posts, categories] = await Promise.all([
    query
      ? getPublishedPosts({
          search: query,
          category: searchParams.category,
          language: searchParams.language as any,
          sortBy: (searchParams.sortBy as any) ?? "latest",
          page,
          limit: 12,
        })
      : { items: [], total: 0, page: 1, limit: 12, totalPages: 0, hasNext: false, hasPrev: false },
    db.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <div className="container-blog py-12">
      <SearchPageClient
        query={query}
        categories={categories}
        currentCategory={searchParams.category}
        currentLanguage={searchParams.language}
        currentSort={searchParams.sortBy}
      />

      {query && (
        <div className="mt-8">
          {posts.total > 0 ? (
            <>
              <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6">
                {posts.total} result{posts.total !== 1 ? "s" : ""} for{" "}
                <strong className="text-gray-700 dark:text-zinc-300">"{query}"</strong>
              </p>
              <PostGrid posts={posts.items as any} />
              <Pagination
                page={page}
                totalPages={posts.totalPages}
                basePath="/search"
                searchParams={{ q: query, ...(searchParams.category && { category: searchParams.category }) }}
              />
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <p className="text-lg font-medium text-gray-700 dark:text-zinc-300 mb-2">
                No results for "{query}"
              </p>
              <p className="text-sm text-gray-400 dark:text-zinc-500">
                Try different keywords or browse by category.
              </p>
            </div>
          )}
        </div>
      )}

      {!query && (
        <div className="text-center py-20 text-gray-400 dark:text-zinc-600">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-lg">Start typing to search posts…</p>
        </div>
      )}
    </div>
  );
}
