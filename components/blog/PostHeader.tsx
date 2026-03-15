// components/blog/PostHeader.tsx
import Image from "next/image";
import Link from "next/link";
import { ClockIcon, EyeIcon, CalendarIcon } from "lucide-react";
import { formatDate, formatViews } from "@/lib/utils";

interface Props {
  post: any;
}

export function PostHeader({ post }: Props) {
  return (
    <header className="border-b border-gray-100 dark:border-zinc-800">
      {/* Cover */}
      {post.coverImage && (
        <div className="w-full aspect-[21/9] max-h-[480px] overflow-hidden bg-gray-100 dark:bg-zinc-900">
          <Image
            src={post.coverImage}
            alt={post.coverImageAlt ?? post.title}
            width={1400}
            height={600}
            priority
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Meta */}
      <div className="container-narrow py-10">
        {/* Category */}
        {post.category && (
          <Link
            href={`/category/${post.category.slug}`}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-5 hover:opacity-80 transition-opacity"
            style={{ backgroundColor: `${post.category.color}18`, color: post.category.color }}
          >
            {post.category.name}
          </Link>
        )}

        {/* Title */}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-zinc-50 leading-tight mb-4 text-balance">
          {post.title}
        </h1>

        {/* Bengali title */}
        {post.titleBn && (
          <h2 className="font-bengali text-2xl text-gray-500 dark:text-zinc-400 mb-4">
            {post.titleBn}
          </h2>
        )}

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-lg md:text-xl text-gray-500 dark:text-zinc-400 leading-relaxed mb-6 font-serif">
            {post.excerpt}
          </p>
        )}

        {/* Author + stats row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-gray-100 dark:border-zinc-800">
          {/* Author */}
          <div className="flex items-center gap-3">
            {post.author.image ? (
              <Image
                src={post.author.image}
                alt={post.author.name ?? ""}
                width={44}
                height={44}
                className="rounded-full"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 font-semibold">
                {post.author.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <Link
                href={`/author/${post.author.id}`}
                className="font-semibold text-gray-900 dark:text-zinc-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors text-sm"
              >
                {post.author.name}
              </Link>
              {post.author.bio && (
                <p className="text-xs text-gray-400 dark:text-zinc-500 mt-0.5 line-clamp-1">
                  {post.author.bio}
                </p>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-400 dark:text-zinc-500">
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5" />
              {formatDate(post.publishedAt ?? post.createdAt)}
            </span>
            {post.readingTime && (
              <span className="flex items-center gap-1.5">
                <ClockIcon className="w-3.5 h-3.5" />
                {post.readingTime} min read
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <EyeIcon className="w-3.5 h-3.5" />
              {formatViews(post.viewCount)} views
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
