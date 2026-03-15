// components/blog/CategoryNav.tsx
import Link from "next/link";
import { db } from "@/lib/db/client";
import { siteConfig } from "@/config/site";
import * as Icons from "lucide-react";

export async function CategoryNav() {
  const categories = await db.category
    .findMany({
      include: { _count: { select: { posts: { where: { status: "PUBLISHED" } } } } },
      orderBy: { order: "asc" },
    })
    .catch(() => []);

  const items = categories.length > 0 ? categories : siteConfig.categories.map((c) => ({ ...c, _count: { posts: 0 }, id: c.slug }));

  return (
    <section className="border-b border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <div className="container-blog">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-3">
          <Link
            href="/"
            className="shrink-0 px-4 py-2 rounded-xl text-sm font-medium text-gray-500 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors"
          >
            All
          </Link>

          {items.map((cat: any) => {
            const Icon = cat.icon ? ((Icons as any)[cat.icon] as React.ElementType) : null;
            return (
              <Link
                key={cat.id ?? cat.slug}
                href={`/category/${cat.slug}`}
                className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors"
                style={{ ["--cat-color" as string]: cat.color }}
              >
                {Icon && <Icon className="w-3.5 h-3.5" style={{ color: cat.color }} />}
                <span>{cat.name}</span>
                {cat._count && (
                  <span className="text-xs text-gray-400 dark:text-zinc-500">
                    {cat._count.posts}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
