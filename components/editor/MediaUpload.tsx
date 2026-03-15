// components/editor/MediaUpload.tsx
"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { UploadCloudIcon, XIcon, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
}

export function MediaUpload({ value, onChange, folder = "covers" }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const upload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed.");
      return;
    }
    setError("");
    setUploading(true);
    setProgress(10);

    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);

      const res = await fetch("/api/upload", { method: "POST", body: form });
      setProgress(80);
      if (!res.ok) throw new Error("Upload failed");
      const { data } = await res.json();
      onChange(data.url);
      setProgress(100);
    } catch (e: any) {
      setError(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [folder, onChange]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) upload(file);
  }, [upload]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) upload(file);
  }, [upload]);

  if (value) {
    return (
      <div className="relative rounded-xl overflow-hidden group">
        <Image
          src={value}
          alt="Cover"
          width={400}
          height={225}
          className="w-full aspect-video object-cover rounded-xl"
        />
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
        >
          <XIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <label
        className={cn(
          "flex flex-col items-center justify-center gap-2 aspect-video rounded-xl border-2 border-dashed cursor-pointer transition-all",
          dragging
            ? "border-sky-400 bg-sky-50 dark:bg-sky-950"
            : "border-gray-200 dark:border-zinc-700 hover:border-sky-300 dark:hover:border-sky-700 bg-gray-50 dark:bg-zinc-800/40"
        )}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input type="file" accept="image/*" onChange={onFileChange} className="sr-only" />

        {uploading ? (
          <div className="text-center">
            <div className="w-8 h-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Uploading {progress}%…</p>
          </div>
        ) : (
          <>
            <UploadCloudIcon className="w-8 h-8 text-gray-300 dark:text-zinc-600" />
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-zinc-400">
                Drop image here or <span className="text-sky-500">browse</span>
              </p>
              <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5">PNG, JPG, WebP · max 10MB</p>
            </div>
          </>
        )}
      </label>

      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
    </div>
  );
}
