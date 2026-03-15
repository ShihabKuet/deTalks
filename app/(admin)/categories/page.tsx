// app/(admin)/categories/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { order: "asc" },
  });

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Categories</h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
          {categories.length} categories
        </p>
      </div>
      <CategoriesManager categories={categories as any} />
    </div>
  );
}
