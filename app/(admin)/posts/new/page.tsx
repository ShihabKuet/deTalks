// app/(admin)/posts/new/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { PostEditor } from "@/components/editor/PostEditor";

export const metadata: Metadata = { title: "New Post" };

export default async function NewPostPage() {
  const [categories, tags] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="animate-fade-in">
      <PostEditor
        mode="create"
        categories={categories}
        tags={tags}
      />
    </div>
  );
}
