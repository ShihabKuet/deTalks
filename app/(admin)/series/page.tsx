// app/(admin)/series/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { SeriesManager } from "@/components/admin/SeriesManager";

export const metadata: Metadata = { title: "Series" };

export default async function SeriesPage() {
  const series = await db.series.findMany({
    include: {
      _count: { select: { posts: true } },
      posts: {
        where:   { status: "PUBLISHED" },
        select:  { id: true, title: true, seriesOrder: true },
        orderBy: { seriesOrder: "asc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Series</h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
          Group related posts into a series
        </p>
      </div>
      <SeriesManager series={series as any} />
    </div>
  );
}
