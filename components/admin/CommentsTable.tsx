// components/admin/CommentsTable.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { CheckIcon, XIcon, AlertTriangleIcon, Trash2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  PENDING:  "bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400",
  APPROVED: "bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400",
  SPAM:     "bg-red-50 dark:bg-red-950 text-red-500 dark:text-red-400",
  DELETED:  "bg-gray-100 dark:bg-zinc-800 text-gray-400 dark:text-zinc-500",
};

async function updateStatus(id: string, status: string) {
  await fetch(`/api/comments/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  window.location.reload();
}

interface Props { comments: any[] }

export function CommentsTable({ comments }: Props) {
  const [loading, setLoading] = useState<string | null>(null);

  const action = async (id: string, status: string) => {
    setLoading(id + status);
    await updateStatus(id, status);
    setLoading(null);
  };

  if (comments.length === 0) {
    return (
      <div className="card-base p-16 text-center text-gray-400 dark:text-zinc-600">
        <p className="text-3xl mb-3">💬</p>
        <p className="font-medium">No comments found</p>
      </div>
    );
  }

  return (
    <div className="card-base overflow-hidden divide-y divide-gray-50 dark:divide-zinc-800/60">
      {comments.map((c) => (
        <div key={c.id} className="px-5 py-4 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors group">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="shrink-0 mt-0.5">
              {c.author?.image ? (
                <Image src={c.author.image} alt="" width={36} height={36} className="rounded-full" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-zinc-800 flex items-center justify-center text-gray-500 text-sm font-medium">
                  {(c.author?.name ?? c.guestName ?? "G")[0].toUpperCase()}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-2 mb-1">
                <span className="text-sm font-semibold text-gray-800 dark:text-zinc-200">
                  {c.author?.name ?? c.guestName ?? "Guest"}
                </span>
                {c.guestEmail && (
                  <span className="text-xs text-gray-400 dark:text-zinc-500">{c.guestEmail}</span>
                )}
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_STYLES[c.status])}>
                  {c.status.toLowerCase()}
                </span>
                <span className="text-xs text-gray-400 dark:text-zinc-500 ml-auto">
                  {format(new Date(c.createdAt), "MMM d, yyyy · h:mm a")}
                </span>
              </div>

              <p className="text-sm text-gray-700 dark:text-zinc-300 leading-relaxed mb-2 line-clamp-3">
                {c.content}
              </p>

              <div className="flex items-center gap-3">
                <Link
                  href={`/post/${c.post.slug}`}
                  target="_blank"
                  className="text-xs text-sky-500 hover:underline truncate max-w-xs"
                >
                  {c.post.title}
                </Link>
                <span className="text-xs text-gray-300 dark:text-zinc-600">·</span>
                <span className="text-xs text-gray-400 dark:text-zinc-500">
                  {c._count?.replies ?? 0} replies · {c._count?.likes ?? 0} likes
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              {c.status !== "APPROVED" && (
                <button
                  onClick={() => action(c.id, "APPROVED")}
                  disabled={loading === c.id + "APPROVED"}
                  title="Approve"
                  className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                </button>
              )}
              {c.status !== "SPAM" && (
                <button
                  onClick={() => action(c.id, "SPAM")}
                  disabled={loading === c.id + "SPAM"}
                  title="Mark spam"
                  className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-500 hover:bg-amber-100 flex items-center justify-center transition-colors"
                >
                  <AlertTriangleIcon className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => action(c.id, "DELETED")}
                disabled={loading === c.id + "DELETED"}
                title="Delete"
                className="w-7 h-7 rounded-lg bg-red-50 dark:bg-red-950 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
              >
                <Trash2Icon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
