// app/(admin)/tags/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { TagsManager } from "@/components/admin/TagsManager";

export const metadata: Metadata = { title: "Tags" };

export default async function TagsPage() {
  const tags = await db.tag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Tags</h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">{tags.length} tags</p>
      </div>
      <TagsManager tags={tags as any} />
    </div>
  );
}
