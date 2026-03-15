// app/(admin)/comments/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { CommentsTable } from "@/components/admin/CommentsTable";
import { Pagination } from "@/components/ui/Pagination";
import type { CommentStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Comments" };

interface PageProps {
  searchParams: { page?: string; status?: CommentStatus };
}

const STATUSES: { label: string; value: CommentStatus | "ALL" }[] = [
  { label: "All",      value: "ALL" },
  { label: "Pending",  value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Spam",     value: "SPAM" },
];

export default async function CommentsPage({ searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const limit = 25;
  const status = searchParams.status;

  const where = status && status !== ("ALL" as any) ? { status } : {};

  const [comments, total, pendingCount] = await Promise.all([
    db.comment.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, image: true } },
        post:   { select: { id: true, title: true, slug: true } },
        _count: { select: { likes: true, replies: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.comment.count({ where }),
    db.comment.count({ where: { status: "PENDING" } }),
  ]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Comments</h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
            {total} total · {pendingCount > 0 && (
              <span className="text-amber-500 font-medium">{pendingCount} pending review</span>
            )}
          </p>
        </div>
      </div>

      {/* Status filter */}
      <div className="flex items-center gap-1 bg-gray-100 dark:bg-zinc-800/60 rounded-xl p-1 w-fit">
        {STATUSES.map(({ label, value }) => {
          const active = (status ?? "ALL") === value;
          return (
            <a
              key={value}
              href={`/admin/comments?status=${value}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                active
                  ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-zinc-100 shadow-sm"
                  : "text-gray-500 dark:text-zinc-400 hover:text-gray-700"
              }`}
            >
              {label}
            </a>
          );
        })}
      </div>

      <CommentsTable comments={comments as any} />
      <Pagination
        page={page}
        totalPages={Math.ceil(total / limit)}
        basePath="/admin/comments"
        searchParams={status ? { status } : undefined}
      />
    </div>
  );
}
