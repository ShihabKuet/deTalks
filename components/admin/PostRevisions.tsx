// components/admin/PostRevisions.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { HistoryIcon, ArrowLeftIcon, RotateCcwIcon } from "lucide-react";

interface Revision {
  id:        string;
  title:     string;
  content:   string;
  createdAt: string;
  createdBy: string;
}

interface Props {
  post:      { id: string; title: string; slug: string };
  revisions: Revision[];
}

export function PostRevisions({ post, revisions }: Props) {
  const [selected, setSelected] = useState<Revision | null>(null);
  const [restoring, setRestoring] = useState(false);

  const restore = async (rev: Revision) => {
    if (!confirm(`Restore this revision? The current content will be saved as a new revision.`)) return;
    setRestoring(true);
    try {
      await fetch(`/api/posts/${post.id}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ title: rev.title, content: rev.content }),
      });
      window.location.href = `/admin/posts/${post.id}`;
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/admin/posts/${post.id}`} className="btn-ghost py-2 text-sm">
          <ArrowLeftIcon className="w-4 h-4" />
          Back to editor
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-50 flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-sky-500" />
            Revision History
          </h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-0.5">{post.title}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revision list */}
        <div className="space-y-2">
          {revisions.length === 0 ? (
            <div className="card-base p-8 text-center text-gray-400 dark:text-zinc-600">
              <HistoryIcon className="w-6 h-6 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No revisions yet</p>
            </div>
          ) : (
            revisions.map((rev, i) => (
              <button
                key={rev.id}
                onClick={() => setSelected(rev)}
                className={`w-full text-left card-base p-4 transition-all ${
                  selected?.id === rev.id
                    ? "border-sky-300 dark:border-sky-700 bg-sky-50/50 dark:bg-sky-950/20"
                    : "hover:border-gray-200 dark:hover:border-zinc-600"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-500 dark:text-zinc-400">
                    {i === 0 ? "Current" : `Rev ${revisions.length - i}`}
                  </span>
                  <span className="text-xs text-gray-400 dark:text-zinc-500">
                    {format(new Date(rev.createdAt), "MMM d, HH:mm")}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-zinc-300 truncate mt-1">
                  {rev.title}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Preview panel */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="card-base p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900 dark:text-zinc-50">{selected.title}</h2>
                  <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5">
                    {format(new Date(selected.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
                <button
                  onClick={() => restore(selected)}
                  disabled={restoring}
                  className="btn-secondary text-sm gap-2"
                >
                  <RotateCcwIcon className="w-4 h-4" />
                  {restoring ? "Restoring…" : "Restore"}
                </button>
              </div>
              <div className="prose prose-sm dark:prose-invert max-h-96 overflow-y-auto border border-gray-100 dark:border-zinc-800 rounded-xl p-4 bg-gray-50 dark:bg-zinc-900">
                <p className="text-xs text-gray-400 font-mono">{selected.content.slice(0, 500)}…</p>
              </div>
            </div>
          ) : (
            <div className="card-base p-12 text-center text-gray-400 dark:text-zinc-600">
              <HistoryIcon className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p>Select a revision to preview it</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
