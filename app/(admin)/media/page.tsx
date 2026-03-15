// app/(admin)/media/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const metadata: Metadata = { title: "Media Library" };

interface PageProps {
  searchParams: { page?: string; type?: string };
}

export default async function MediaPage({ searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const limit = 24;
  const type = searchParams.type as any;

  const where = type ? { type } : {};

  const [media, total] = await Promise.all([
    db.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.media.count({ where }),
  ]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Media Library</h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">{total} files</p>
        </div>
      </div>
      <MediaLibrary
        media={media as any}
        total={total}
        page={page}
        totalPages={Math.ceil(total / limit)}
      />
    </div>
  );
}
