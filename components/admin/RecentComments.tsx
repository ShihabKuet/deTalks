// components/admin/RecentComments.tsx
"use client";

import Link from "next/link";
import { CheckIcon, XIcon } from "lucide-react";

interface Props { comments: any[] }

export function RecentComments({ comments }: Props) {
  const approve = async (id: string) => {
    await fetch(`/api/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "APPROVED" }),
    });
    window.location.reload();
  };

  const spam = async (id: string) => {
    await fetch(`/api/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "SPAM" }),
    });
    window.location.reload();
  };

  return (
    <div className="card-base">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-zinc-800">
        <h3 className="font-semibold text-gray-900 dark:text-zinc-50 text-sm">Pending Comments</h3>
        <Link href="/admin/comments" className="text-xs text-sky-500 hover:text-sky-600">
          View all →
        </Link>
      </div>

      {comments.length === 0 ? (
        <div className="px-5 py-8 text-center text-sm text-gray-400 dark:text-zinc-500">
          No pending comments 🎉
        </div>
      ) : (
        <div className="divide-y divide-gray-50 dark:divide-zinc-800/60">
          {comments.map((c) => (
            <div key={c.id} className="px-5 py-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-gray-700 dark:text-zinc-300">
                    {c.author?.name ?? c.guestName ?? "Guest"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5 line-clamp-2">
                    {c.content}
                  </p>
                  <Link
                    href={`/post/${c.post.slug}`}
                    className="text-xs text-sky-500 hover:underline mt-1 inline-block truncate max-w-full"
                  >
                    {c.post.title}
                  </Link>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => approve(c.id)}
                    className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                    title="Approve"
                  >
                    <CheckIcon className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => spam(c.id)}
                    className="w-6 h-6 rounded-lg bg-red-50 dark:bg-red-950 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
                    title="Spam"
                  >
                    <XIcon className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
