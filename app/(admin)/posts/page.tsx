// app/(admin)/posts/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { getAdminPosts } from "@/lib/db/posts";
import { AdminPostsTable } from "@/components/admin/AdminPostsTable";
import { PostsFilter } from "@/components/admin/PostsFilter";
import { Pagination } from "@/components/ui/Pagination";
import type { PostStatus } from "@/types/post";

export const metadata: Metadata = { title: "Posts" };

interface PageProps {
  searchParams: {
    page?: string;
    status?: PostStatus;
    search?: string;
  };
}

export default async function AdminPostsPage({ searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const posts = await getAdminPosts({
    page,
    limit: 20,
    status: searchParams.status,
    search: searchParams.search,
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Posts</h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
            {posts.total} total posts
          </p>
        </div>
        <Link href="/admin/posts/new" className="btn-primary">
          <PlusIcon className="w-4 h-4" />
          New Post
        </Link>
      </div>

      <PostsFilter currentStatus={searchParams.status} currentSearch={searchParams.search} />
      <AdminPostsTable posts={posts.items as any} />
      <Pagination page={page} totalPages={posts.totalPages} basePath="/admin/posts" />
    </div>
  );
}
