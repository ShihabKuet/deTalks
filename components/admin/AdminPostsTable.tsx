// components/admin/AdminPostsTable.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  EditIcon, EyeIcon, Trash2Icon, MoreHorizontalIcon,
  CheckCircle2Icon, ClockIcon, ArchiveIcon, FileIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_CONFIG = {
  PUBLISHED: { label: "Published",  icon: CheckCircle2Icon, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950" },
  DRAFT:     { label: "Draft",      icon: FileIcon,          color: "text-amber-600 dark:text-amber-400",    bg: "bg-amber-50 dark:bg-amber-950" },
  SCHEDULED: { label: "Scheduled",  icon: ClockIcon,         color: "text-sky-600 dark:text-sky-400",        bg: "bg-sky-50 dark:bg-sky-950" },
  ARCHIVED:  { label: "Archived",   icon: ArchiveIcon,       color: "text-gray-500 dark:text-zinc-500",      bg: "bg-gray-50 dark:bg-zinc-800" },
};

interface Props { posts: any[] }

export function AdminPostsTable({ posts }: Props) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await fetch(`/api/posts/${id}`, { method: "DELETE" });
      window.location.reload();
    } finally {
      setDeleting(null);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="card-base p-16 text-center text-gray-400 dark:text-zinc-600">
        <FileIcon className="w-8 h-8 mx-auto mb-3 opacity-40" />
        <p className="font-medium">No posts yet</p>
        <p className="text-sm mt-1">Create your first post to get started.</p>
      </div>
    );
  }

  return (
    <div className="card-base overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
            <th className="text-left px-5 py-3.5 font-medium text-gray-500 dark:text-zinc-400 text-xs uppercase tracking-wider">
              Title
            </th>
            <th className="text-left px-4 py-3.5 font-medium text-gray-500 dark:text-zinc-400 text-xs uppercase tracking-wider hidden md:table-cell">
              Category
            </th>
            <th className="text-left px-4 py-3.5 font-medium text-gray-500 dark:text-zinc-400 text-xs uppercase tracking-wider hidden lg:table-cell">
              Status
            </th>
            <th className="text-left px-4 py-3.5 font-medium text-gray-500 dark:text-zinc-400 text-xs uppercase tracking-wider hidden xl:table-cell">
              Stats
            </th>
            <th className="text-left px-4 py-3.5 font-medium text-gray-500 dark:text-zinc-400 text-xs uppercase tracking-wider hidden lg:table-cell">
              Date
            </th>
            <th className="px-4 py-3.5 w-16" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/60">
          {posts.map((post) => {
            const sc = STATUS_CONFIG[post.status as keyof typeof STATUS_CONFIG];
            return (
              <tr
                key={post.id}
                className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/30 transition-colors group"
              >
                {/* Title */}
                <td className="px-5 py-4">
                  <div className="max-w-xs">
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className="font-medium text-gray-900 dark:text-zinc-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors line-clamp-1"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5 font-mono">
                      /{post.slug}
                    </p>
                  </div>
                </td>

                {/* Category */}
                <td className="px-4 py-4 hidden md:table-cell">
                  {post.category ? (
                    <span className="text-xs text-gray-500 dark:text-zinc-400">
                      {post.category.name}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-300 dark:text-zinc-600">—</span>
                  )}
                </td>

                {/* Status */}
                <td className="px-4 py-4 hidden lg:table-cell">
                  <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium", sc.bg, sc.color)}>
                    <sc.icon className="w-3 h-3" />
                    {sc.label}
                  </span>
                </td>

                {/* Stats */}
                <td className="px-4 py-4 hidden xl:table-cell">
                  <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-zinc-500 tabular-nums">
                    <span title="Views">👁 {post.viewCount ?? 0}</span>
                    <span title="Comments">💬 {post._count?.comments ?? 0}</span>
                    <span title="Likes">❤ {post.likeCount ?? 0}</span>
                  </div>
                </td>

                {/* Date */}
                <td className="px-4 py-4 hidden lg:table-cell">
                  <span className="text-xs text-gray-400 dark:text-zinc-500">
                    {post.publishedAt
                      ? format(new Date(post.publishedAt), "MMM d, yyyy")
                      : format(new Date(post.updatedAt), "MMM d, yyyy")}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className="btn-icon w-7 h-7 rounded-lg"
                      title="Edit"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </Link>
                    {post.status === "PUBLISHED" && (
                      <Link
                        href={`/post/${post.slug}`}
                        target="_blank"
                        className="btn-icon w-7 h-7 rounded-lg"
                        title="View"
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    <button
                      onClick={() => handleDelete(post.id)}
                      disabled={deleting === post.id}
                      className="btn-icon w-7 h-7 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                      title="Delete"
                    >
                      <Trash2Icon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
