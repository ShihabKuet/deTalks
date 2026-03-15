// components/admin/MediaLibrary.tsx
"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { UploadCloudIcon, CopyIcon, Trash2Icon, ImageIcon } from "lucide-react";
import { formatBytes, formatDate } from "@/lib/utils";
import { Pagination } from "@/components/ui/Pagination";

interface MediaItem {
  id: string;
  filename: string;
  url: string;
  type: string;
  mimeType: string;
  size: number;
  width?: number | null;
  height?: number | null;
  alt?: string | null;
  createdAt: string;
}

interface Props {
  media: MediaItem[];
  total: number;
  page: number;
  totalPages: number;
}

export function MediaLibrary({ media, total, page, totalPages }: Props) {
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [copied, setCopied] = useState(false);

  const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "library");
      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (res.ok) window.location.reload();
    } finally {
      setUploading(false);
    }
  }, []);

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteMedia = async (id: string) => {
    if (!confirm("Delete this file?")) return;
    await fetch(`/api/media/${id}`, { method: "DELETE" });
    window.location.reload();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      {/* Grid */}
      <div className="xl:col-span-3 space-y-5">
        {/* Upload dropzone */}
        <label className={`flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
          uploading
            ? "border-sky-300 bg-sky-50 dark:bg-sky-950"
            : "border-gray-200 dark:border-zinc-700 hover:border-sky-300 dark:hover:border-sky-700 bg-gray-50 dark:bg-zinc-800/30"
        }`}>
          <input type="file" accept="image/*,video/*,.pdf" onChange={handleUpload} className="sr-only" />
          {uploading ? (
            <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <UploadCloudIcon className="w-8 h-8 text-gray-300 dark:text-zinc-600" />
          )}
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 dark:text-zinc-400">
              {uploading ? "Uploading…" : "Drop files or click to upload"}
            </p>
            <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5">Images, videos, PDFs · max 10MB</p>
          </div>
        </label>

        {/* Media grid */}
        {media.length === 0 ? (
          <div className="text-center py-20 text-gray-400 dark:text-zinc-600">
            <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No files uploaded yet.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              {media.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className={`group relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-zinc-800 border-2 transition-all ${
                    selected?.id === item.id
                      ? "border-sky-500 shadow-md"
                      : "border-transparent hover:border-gray-300 dark:hover:border-zinc-600"
                  }`}
                >
                  {item.type === "IMAGE" ? (
                    <Image
                      src={item.url}
                      alt={item.alt ?? item.filename}
                      fill
                      className="object-cover"
                      sizes="120px"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <ImageIcon className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} basePath="/admin/media" />
          </>
        )}
      </div>

      {/* Detail panel */}
      <div className="xl:col-span-1">
        {selected ? (
          <div className="card-base p-5 space-y-4 sticky top-20">
            {selected.type === "IMAGE" && (
              <div className="aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-zinc-800">
                <Image
                  src={selected.url}
                  alt={selected.alt ?? selected.filename}
                  width={300}
                  height={200}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-gray-400 dark:text-zinc-500 mb-0.5">Filename</p>
                <p className="text-gray-700 dark:text-zinc-300 truncate text-xs font-mono">{selected.filename}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-zinc-500 mb-0.5">Size</p>
                <p className="text-gray-700 dark:text-zinc-300 text-xs">{formatBytes(selected.size)}</p>
              </div>
              {selected.width && (
                <div>
                  <p className="text-xs text-gray-400 dark:text-zinc-500 mb-0.5">Dimensions</p>
                  <p className="text-gray-700 dark:text-zinc-300 text-xs">{selected.width} × {selected.height}px</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-400 dark:text-zinc-500 mb-0.5">Uploaded</p>
                <p className="text-gray-700 dark:text-zinc-300 text-xs">{formatDate(selected.createdAt)}</p>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <button
                onClick={() => copyUrl(selected.url)}
                className="w-full btn-secondary py-2 text-sm gap-2"
              >
                <CopyIcon className="w-3.5 h-3.5" />
                {copied ? "Copied!" : "Copy URL"}
              </button>
              <button
                onClick={() => deleteMedia(selected.id)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
              >
                <Trash2Icon className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="card-base p-8 text-center text-gray-400 dark:text-zinc-600">
            <p className="text-sm">Select a file to see details</p>
          </div>
        )}
      </div>
    </div>
  );
}
