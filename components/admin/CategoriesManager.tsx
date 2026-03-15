// components/admin/CategoriesManager.tsx
"use client";

import { useState } from "react";

import { EditIcon, PlusCircleIcon, Trash2Icon, CheckIcon, XIcon } from "lucide-react";
import { cn, createSlug } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  description: string | null;
  color: string | null;
  icon: string | null;
  order: number;
  _count: { posts: number };
}

interface Props { categories: Category[] }

const PRESET_COLORS = [
  "#6366f1", "#0ea5e9", "#10b981", "#f59e0b",
  "#ec4899", "#8b5cf6", "#ef4444", "#14b8a6",
];

function CategoryRow({ cat, onSave, onDelete }: {
  cat: Category;
  onSave: (id: string, data: Partial<Category>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(cat.name);
  const [nameBn, setNameBn] = useState(cat.nameBn ?? "");
  const [color, setColor] = useState(cat.color ?? "#6366f1");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    await onSave(cat.id, { name, nameBn: nameBn || null, slug: createSlug(name), color });
    setSaving(false);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="card-base p-4 space-y-3 border-l-4" style={{ borderLeftColor: color }}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">Name (EN)</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-base" />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">নাম (বাংলা)</label>
            <input value={nameBn} onChange={(e) => setNameBn(e.target.value)} className="input-base font-bengali" />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 dark:text-zinc-400 mb-2 block">Color</label>
          <div className="flex items-center gap-2 flex-wrap">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  "w-7 h-7 rounded-full border-2 transition-transform",
                  color === c ? "scale-110 border-gray-400" : "border-transparent"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-7 h-7 rounded-full border border-gray-200 dark:border-zinc-700 cursor-pointer bg-transparent"
              title="Custom color"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={save}
            disabled={saving || !name.trim()}
            className="btn-primary py-1.5 text-sm"
          >
            <CheckIcon className="w-3.5 h-3.5" />
            {saving ? "Saving…" : "Save"}
          </button>
          <button onClick={() => setEditing(false)} className="btn-secondary py-1.5 text-sm">
            <XIcon className="w-3.5 h-3.5" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card-base p-4 flex items-center gap-4 group border-l-4" style={{ borderLeftColor: cat.color ?? "#e5e7eb" }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-800 dark:text-zinc-200">{cat.name}</span>
          {cat.nameBn && (
            <span className="text-gray-400 dark:text-zinc-500 font-bengali text-sm">{cat.nameBn}</span>
          )}
          <span className="text-xs text-gray-300 dark:text-zinc-600 font-mono">/{cat.slug}</span>
        </div>
        <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5">{cat._count.posts} posts</p>
      </div>

      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing(true)}
          className="btn-icon w-7 h-7 rounded-lg"
          title="Edit"
        >
          <EditIcon className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => {
            if (cat._count.posts > 0 && !confirm(`This category has ${cat._count.posts} posts. Delete anyway?`)) return;
            onDelete(cat.id);
          }}
          className="btn-icon w-7 h-7 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
          title="Delete"
        >
          <Trash2Icon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function CategoriesManager({ categories: initial }: Props) {
  const [categories, setCategories] = useState(initial);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newNameBn, setNewNameBn] = useState("");
  const [newColor, setNewColor] = useState("#6366f1");
  const [saving, setSaving] = useState(false);

  const handleSave = async (id: string, data: Partial<Category>) => {
    const res = await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const updated = await res.json();
      setCategories((cats) => cats.map((c) => (c.id === id ? { ...c, ...updated.data } : c)));
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    setCategories((cats) => cats.filter((c) => c.id !== id));
  };

  const handleAdd = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          nameBn: newNameBn || null,
          slug: createSlug(newName),
          color: newColor,
          order: categories.length,
        }),
      });
      if (res.ok) {
        const { data } = await res.json();
        setCategories((cats) => [...cats, { ...data, _count: { posts: 0 } }]);
        setAdding(false);
        setNewName("");
        setNewNameBn("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {categories.map((cat) => (
        <CategoryRow key={cat.id} cat={cat} onSave={handleSave} onDelete={handleDelete} />
      ))}

      {adding ? (
        <div className="card-base p-4 space-y-3 border-2 border-sky-200 dark:border-sky-800">
          <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">New Category</p>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Category name (EN)"
              className="input-base"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <input
              value={newNameBn}
              onChange={(e) => setNewNameBn(e.target.value)}
              placeholder="নাম (বাংলা)"
              className="input-base font-bengali"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                className={cn(
                  "w-7 h-7 rounded-full border-2 transition-transform",
                  newColor === c ? "scale-110 border-gray-400" : "border-transparent"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={handleAdd} disabled={saving || !newName.trim()} className="btn-primary py-1.5 text-sm">
              <PlusCircleIcon className="w-3.5 h-3.5" />
              {saving ? "Adding…" : "Add Category"}
            </button>
            <button onClick={() => setAdding(false)} className="btn-secondary py-1.5 text-sm">Cancel</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-gray-200 dark:border-zinc-700 text-sm text-gray-500 dark:text-zinc-400 hover:border-sky-300 dark:hover:border-sky-700 hover:text-sky-600 dark:hover:text-sky-400 transition-all"
        >
          <PlusCircleIcon className="w-4 h-4" />
          Add Category
        </button>
      )}
    </div>
  );
}
