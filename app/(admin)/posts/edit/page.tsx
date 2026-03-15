// app/(admin)/posts/edit/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db/client";
import { PostEditor } from "@/components/editor/PostEditor";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await db.post.findUnique({ where: { id: params.id }, select: { title: true } });
  return { title: post ? `Edit: ${post.title}` : "Edit Post" };
}

export default async function EditPostPage({ params }: PageProps) {
  const [post, categories, tags] = await Promise.all([
    db.post.findUnique({
      where: { id: params.id },
      include: {
        tags: { include: { tag: true } },
        category: true,
        series: true,
      },
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!post) notFound();

  return (
    <div className="animate-fade-in">
      <PostEditor mode="edit" initialData={post} categories={categories} tags={tags} />
    </div>
  );
}
