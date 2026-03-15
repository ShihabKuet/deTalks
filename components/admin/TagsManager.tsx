// components/admin/TagsManager.tsx
"use client";

import { useState } from "react";
import { PlusCircleIcon, Trash2Icon, EditIcon, CheckIcon, XIcon } from "lucide-react";
import { createSlug } from "@/lib/utils";

interface Tag {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  _count: { posts: number };
}

interface Props { tags: Tag[] }

export function TagsManager({ tags: initial }: Props) {
  const [tags, setTags] = useState(initial);
  const [newTag, setNewTag] = useState("");
  const [newTagBn, setNewTagBn] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editNameBn, setEditNameBn] = useState("");
  const [saving, setSaving] = useState(false);

  const addTag = async () => {
    if (!newTag.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTag.trim(), nameBn: newTagBn.trim() || null, slug: createSlug(newTag) }),
      });
      if (res.ok) {
        const { data } = await res.json();
        setTags((t) => [...t, { ...data, _count: { posts: 0 } }].sort((a, b) => a.name.localeCompare(b.name)));
        setNewTag("");
        setNewTagBn("");
      }
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async (id: string) => {
    const res = await fetch(`/api/tags/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, nameBn: editNameBn || null, slug: createSlug(editName) }),
    });
    if (res.ok) {
      const { data } = await res.json();
      setTags((t) => t.map((tag) => (tag.id === id ? { ...tag, ...data } : tag)));
      setEditId(null);
    }
  };

  const deleteTag = async (id: string) => {
    const tag = tags.find((t) => t.id === id);
    if (tag && tag._count.posts > 0 && !confirm(`"${tag.name}" is used in ${tag._count.posts} posts. Delete anyway?`)) return;
    await fetch(`/api/tags/${id}`, { method: "DELETE" });
    setTags((t) => t.filter((tag) => tag.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Add new tag */}
      <div className="card-base p-4">
        <p className="text-sm font-medium text-gray-700 dark:text-zinc-300 mb-3">Add New Tag</p>
        <div className="flex gap-3 flex-wrap">
          <input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Tag name (English)"
            className="input-base flex-1 min-w-48"
            onKeyDown={(e) => e.key === "Enter" && addTag()}
          />
          <input
            value={newTagBn}
            onChange={(e) => setNewTagBn(e.target.value)}
            placeholder="নাম (বাংলা)"
            className="input-base flex-1 min-w-32 font-bengali"
            onKeyDown={(e) => e.key === "Enter" && addTag()}
          />
          <button
            onClick={addTag}
            disabled={saving || !newTag.trim()}
            className="btn-primary shrink-0"
          >
            <PlusCircleIcon className="w-4 h-4" />
            {saving ? "Adding…" : "Add Tag"}
          </button>
        </div>
      </div>

      {/* Tags list */}
      <div className="card-base overflow-hidden">
        <div className="divide-y divide-gray-50 dark:divide-zinc-800/60">
          {tags.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-gray-400 dark:text-zinc-500">
              No tags yet. Add your first tag above.
            </div>
          ) : (
            tags.map((tag) =>
              editId === tag.id ? (
                <div key={tag.id} className="px-5 py-3 flex items-center gap-3 bg-sky-50/50 dark:bg-sky-950/20">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="input-base py-1.5 text-sm flex-1"
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(tag.id)}
                    autoFocus
                  />
                  <input
                    value={editNameBn}
                    onChange={(e) => setEditNameBn(e.target.value)}
                    placeholder="বাংলা"
                    className="input-base py-1.5 text-sm w-32 font-bengali"
                    onKeyDown={(e) => e.key === "Enter" && saveEdit(tag.id)}
                  />
                  <button onClick={() => saveEdit(tag.id)} className="btn-icon w-7 h-7 text-emerald-600">
                    <CheckIcon className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setEditId(null)} className="btn-icon w-7 h-7">
                    <XIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div key={tag.id} className="px-5 py-3 flex items-center gap-3 group hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                  <div className="flex-1">
                    <span className="text-sm font-medium text-gray-800 dark:text-zinc-200">{tag.name}</span>
                    {tag.nameBn && (
                      <span className="ml-2 text-sm text-gray-400 dark:text-zinc-500 font-bengali">{tag.nameBn}</span>
                    )}
                    <span className="ml-2 text-xs font-mono text-gray-300 dark:text-zinc-600">#{tag.slug}</span>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-zinc-500 tabular-nums">{tag._count.posts} posts</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => { setEditId(tag.id); setEditName(tag.name); setEditNameBn(tag.nameBn ?? ""); }}
                      className="btn-icon w-7 h-7 rounded-lg"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteTag(tag.id)}
                      className="btn-icon w-7 h-7 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                    >
                      <Trash2Icon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            )
          )}
        </div>
      </div>
    </div>
  );
}
