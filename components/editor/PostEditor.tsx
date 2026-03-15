// components/editor/PostEditor.tsx
"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SaveIcon, EyeIcon, SendIcon, ChevronDownIcon, XIcon, PlusIcon } from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { MediaUpload } from "./MediaUpload";
import { cn } from "@/lib/utils";
import { createSlug } from "@/lib/utils";

const postSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  titleBn: z.string().max(200).optional(),
  slug: z.string().min(1).max(220).regex(/^[a-z0-9-]+$/, "Slug: lowercase, numbers, hyphens only"),
  excerpt: z.string().max(400).optional(),
  excerptBn: z.string().max(400).optional(),
  categoryId: z.string().optional(),
  language: z.enum(["EN", "BN", "BOTH"]),
  featured: z.boolean(),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]),
  publishedAt: z.string().optional(),
});

type PostFormData = z.infer<typeof postSchema>;

interface Props {
  mode: "create" | "edit";
  initialData?: any;
  categories: Array<{ id: string; name: string }>;
  tags: Array<{ id: string; name: string; slug: string }>;
}

export function PostEditor({ mode, initialData, categories, tags }: Props) {
  const router = useRouter();
  const [content, setContent] = useState<string>(initialData?.content ?? "");
  const [contentBn, setContentBn] = useState<string>(initialData?.contentBn ?? "");
  const [coverImage, setCoverImage] = useState<string>(initialData?.coverImage ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData?.tags?.map((t: any) => t.tag.id) ?? []
  );
  const [activeLang, setActiveLang] = useState<"EN" | "BN">("EN");
  const [activeTab, setActiveTab] = useState<"write" | "seo" | "settings">("write");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      titleBn: initialData?.titleBn ?? "",
      slug: initialData?.slug ?? "",
      excerpt: initialData?.excerpt ?? "",
      excerptBn: initialData?.excerptBn ?? "",
      categoryId: initialData?.categoryId ?? "",
      language: initialData?.language ?? "EN",
      featured: initialData?.featured ?? false,
      seoTitle: initialData?.seoTitle ?? "",
      seoDescription: initialData?.seoDescription ?? "",
      seoKeywords: initialData?.seoKeywords ?? "",
      status: initialData?.status ?? "DRAFT",
    },
  });

  const title = watch("title");

  // Auto-generate slug from title
  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue("title", e.target.value);
      if (mode === "create") {
        setValue("slug", createSlug(e.target.value));
      }
    },
    [mode, setValue]
  );

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const onSubmit = async (data: PostFormData) => {
    setSaving(true);
    setSaveStatus("saving");
    try {
      const payload = {
        ...data,
        content,
        contentBn,
        coverImage,
        tags: selectedTags,
      };
      const url = mode === "create" ? "/api/posts" : `/api/posts/${initialData.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Save failed");
      const saved = await res.json();
      setSaveStatus("saved");

      if (mode === "create") {
        router.push(`/admin/posts/${saved.data.id}`);
      }
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => router.back()} className="btn-ghost">
            ← Back
          </button>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-zinc-50">
            {mode === "create" ? "New Post" : "Edit Post"}
          </h1>
          {saveStatus === "saved" && (
            <span className="text-xs text-emerald-500 animate-fade-in">Saved ✓</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.open(`/post/${watch("slug")}`, "_blank")}
            className="btn-secondary py-2"
            disabled={!watch("slug")}
          >
            <EyeIcon className="w-4 h-4" />
            Preview
          </button>
          <button
            type="submit"
            disabled={saving}
            onClick={() => setValue("status", "DRAFT")}
            className="btn-secondary py-2"
          >
            <SaveIcon className="w-4 h-4" />
            Save Draft
          </button>
          <button
            type="submit"
            disabled={saving}
            onClick={() => setValue("status", "PUBLISHED")}
            className="btn-primary py-2"
          >
            <SendIcon className="w-4 h-4" />
            Publish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        {/* Main editor area */}
        <div className="xl:col-span-3 space-y-4">
          {/* Title */}
          <div>
            <input
              {...register("title")}
              onChange={handleTitleChange}
              placeholder="Post title…"
              className={cn(
                "w-full px-0 py-2 text-3xl font-display font-bold",
                "bg-transparent border-none outline-none",
                "text-gray-900 dark:text-zinc-50 placeholder-gray-300 dark:placeholder-zinc-700",
                "border-b-2 border-gray-100 dark:border-zinc-800 focus:border-sky-300 dark:focus:border-sky-700",
                "transition-colors"
              )}
            />
            {errors.title && (
              <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Bengali title (optional) */}
          <input
            {...register("titleBn")}
            placeholder="বাংলা শিরোনাম (ঐচ্ছিক)…"
            className="w-full px-0 py-1 text-xl font-bengali bg-transparent border-none outline-none text-gray-600 dark:text-zinc-400 placeholder-gray-300 dark:placeholder-zinc-700 border-b border-gray-100 dark:border-zinc-800 focus:border-sky-300 transition-colors"
          />

          {/* Language toggle for content */}
          <div className="flex items-center gap-2">
            {(["EN", "BN"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveLang(lang)}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-medium transition-colors",
                  activeLang === lang
                    ? "bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300"
                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800"
                )}
              >
                {lang === "EN" ? "🇬🇧 English" : "🇧🇩 বাংলা"}
              </button>
            ))}
            <span className="text-xs text-gray-400 dark:text-zinc-500 ml-2">
              Toggle to write in both languages
            </span>
          </div>

          {/* Rich text editor */}
          <RichTextEditor
            key={activeLang}
            content={activeLang === "EN" ? content : contentBn}
            onChange={(json) => {
              if (activeLang === "EN") setContent(json);
              else setContentBn(json);
            }}
            placeholder={
              activeLang === "EN"
                ? "Start writing your post…"
                : "এখানে বাংলায় লিখুন…"
            }
            className="min-h-[500px]"
          />
        </div>

        {/* Settings sidebar */}
        <div className="space-y-4">
          {/* Tab nav */}
          <div className="flex rounded-xl overflow-hidden border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 p-1 gap-1">
            {(["write", "seo", "settings"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "flex-1 py-1.5 text-xs font-medium rounded-lg transition-all capitalize",
                  activeTab === tab
                    ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-zinc-100 shadow-sm"
                    : "text-gray-500 dark:text-zinc-400 hover:text-gray-700"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Write tab */}
          {activeTab === "write" && (
            <div className="space-y-4">
              {/* Cover image */}
              <div className="card-base p-4 space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">Cover Image</p>
                <MediaUpload
                  value={coverImage}
                  onChange={setCoverImage}
                />
              </div>

              {/* Category */}
              <div className="card-base p-4 space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">Category</p>
                <select {...register("categoryId")} className="input-base">
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div className="card-base p-4 space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={cn(
                        "tag-pill",
                        selectedTags.includes(tag.id) &&
                          "!bg-sky-100 dark:!bg-sky-900 !text-sky-700 dark:!text-sky-300"
                      )}
                    >
                      {selectedTags.includes(tag.id) ? "✓ " : ""}
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Excerpt */}
              <div className="card-base p-4 space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">Excerpt</p>
                <textarea
                  {...register("excerpt")}
                  placeholder="Short description (shown in listings)…"
                  rows={3}
                  className="input-base resize-none"
                />
                <textarea
                  {...register("excerptBn")}
                  placeholder="বাংলা সারাংশ…"
                  rows={2}
                  className="input-base resize-none font-bengali"
                />
              </div>

              {/* Language */}
              <div className="card-base p-4 space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">Post Language</p>
                <select {...register("language")} className="input-base">
                  <option value="EN">English</option>
                  <option value="BN">বাংলা</option>
                  <option value="BOTH">Both</option>
                </select>
              </div>

              {/* Featured */}
              <div className="card-base p-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-zinc-300">Featured Post</p>
                    <p className="text-xs text-gray-400 dark:text-zinc-500">Show in hero section</p>
                  </div>
                  <input type="checkbox" {...register("featured")} className="w-4 h-4 accent-sky-500" />
                </label>
              </div>
            </div>
          )}

          {/* SEO tab */}
          {activeTab === "seo" && (
            <div className="space-y-4">
              <div className="card-base p-4 space-y-4">
                <p className="text-sm font-semibold text-gray-700 dark:text-zinc-300">SEO Settings</p>

                <div>
                  <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">
                    SEO Title <span className="text-gray-300">{(watch("seoTitle") ?? "").length}/70</span>
                  </label>
                  <input {...register("seoTitle")} placeholder={title} className="input-base" />
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">
                    Meta Description <span className="text-gray-300">{(watch("seoDescription") ?? "").length}/160</span>
                  </label>
                  <textarea
                    {...register("seoDescription")}
                    rows={3}
                    placeholder="Brief description for search engines…"
                    className="input-base resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">Keywords</label>
                  <input
                    {...register("seoKeywords")}
                    placeholder="react, nextjs, tutorial, …"
                    className="input-base"
                  />
                  <p className="text-xs text-gray-400 mt-1">Comma separated</p>
                </div>

                {/* SEO preview */}
                <div className="rounded-xl border border-gray-100 dark:border-zinc-800 p-3 bg-gray-50 dark:bg-zinc-800/50">
                  <p className="text-xs font-medium text-gray-400 mb-2">Search Preview</p>
                  <p className="text-sky-600 text-sm truncate font-medium">
                    {watch("seoTitle") || title || "Post Title"}
                  </p>
                  <p className="text-emerald-600 text-xs truncate mt-0.5">
                    yourdomain.com/post/{watch("slug") || "post-slug"}
                  </p>
                  <p className="text-gray-500 dark:text-zinc-400 text-xs mt-1 line-clamp-2">
                    {watch("seoDescription") || watch("excerpt") || "Post description will appear here…"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Settings tab */}
          {activeTab === "settings" && (
            <div className="space-y-4">
              <div className="card-base p-4 space-y-4">
                <p className="text-sm font-semibold text-gray-700 dark:text-zinc-300">Post Settings</p>

                <div>
                  <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">Slug</label>
                  <input {...register("slug")} className="input-base font-mono text-sm" />
                  {errors.slug && (
                    <p className="text-xs text-red-500 mt-1">{errors.slug.message}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">Status</label>
                  <select {...register("status")} className="input-base">
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-gray-500 dark:text-zinc-400 mb-1 block">
                    Publish Date
                  </label>
                  <input
                    type="datetime-local"
                    {...register("publishedAt")}
                    className="input-base"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
