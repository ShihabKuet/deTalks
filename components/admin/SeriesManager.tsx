// components/admin/SeriesManager.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { PlusCircleIcon, Trash2Icon, BookOpenIcon, ChevronDownIcon } from "lucide-react";
import { createSlug } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Series {
  id:    string;
  title: string;
  slug:  string;
  _count: { posts: number };
  posts:  { id: string; title: string; seriesOrder: number | null }[];
}

interface Props { series: Series[] }

export function SeriesManager({ series: initial }: Props) {
  const [series, setSeries] = useState(initial);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [saving, setSaving] = useState(false);

  const addSeries = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/series", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, slug: createSlug(newTitle), description: newDesc }),
      });
      if (res.ok) {
        const { data } = await res.json();
        setSeries((s) => [{ ...data, _count: { posts: 0 }, posts: [] }, ...s]);
        setAdding(false);
        setNewTitle("");
        setNewDesc("");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteSeries = async (id: string) => {
    const s = series.find((x) => x.id === id);
    if (s && s._count.posts > 0 && !confirm(`Series has ${s._count.posts} posts. Delete anyway?`)) return;
    await fetch(`/api/series/${id}`, { method: "DELETE" });
    setSeries((s) => s.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Add form */}
      {adding ? (
        <div className="card-base p-5 space-y-3 border-2 border-sky-200 dark:border-sky-800">
          <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">New Series</p>
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Series title"
            className="input-base"
            autoFocus
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description (optional)"
            rows={2}
            className="input-base resize-none"
          />
          <div className="flex gap-2">
            <button onClick={addSeries} disabled={saving || !newTitle.trim()} className="btn-primary text-sm">
              {saving ? "Creating…" : "Create Series"}
            </button>
            <button onClick={() => setAdding(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-700 text-sm text-gray-500 hover:border-sky-300 dark:hover:border-sky-700 hover:text-sky-600 transition-all"
        >
          <PlusCircleIcon className="w-4 h-4" />
          New Series
        </button>
      )}

      {/* Series list */}
      {series.length === 0 ? (
        <div className="card-base p-10 text-center text-gray-400 dark:text-zinc-600">
          <BookOpenIcon className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p>No series yet. Create your first one.</p>
        </div>
      ) : (
        series.map((s) => (
          <div key={s.id} className="card-base overflow-hidden">
            <div
              className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors group"
              onClick={() => setExpanded(expanded === s.id ? null : s.id)}
            >
              <BookOpenIcon className="w-5 h-5 text-sky-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 dark:text-zinc-200">{s.title}</p>
                <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5">
                  {s._count.posts} posts · /{s.slug}
                </p>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); deleteSeries(s.id); }}
                  className="btn-icon w-7 h-7 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                >
                  <Trash2Icon className="w-3.5 h-3.5" />
                </button>
              </div>
              <ChevronDownIcon className={cn("w-4 h-4 text-gray-400 transition-transform shrink-0", expanded === s.id && "rotate-180")} />
            </div>

            {expanded === s.id && s.posts.length > 0 && (
              <div className="border-t border-gray-100 dark:border-zinc-800 px-4 py-3">
                <p className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">Posts</p>
                <div className="space-y-1.5">
                  {s.posts.map((p) => (
                    <Link
                      key={p.id}
                      href={`/admin/posts/${p.id}`}
                      className="flex items-center gap-3 text-sm text-gray-600 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors"
                    >
                      <span className="w-5 h-5 flex items-center justify-center rounded bg-gray-100 dark:bg-zinc-800 text-xs font-mono text-gray-400">
                        {p.seriesOrder ?? "—"}
                      </span>
                      {p.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
