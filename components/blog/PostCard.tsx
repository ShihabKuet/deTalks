// components/blog/PostCard.tsx
import Link from "next/link";
import Image from "next/image";
import { ClockIcon, EyeIcon, HeartIcon, MessageCircleIcon } from "lucide-react";
import { cn, formatDate, formatViews } from "@/lib/utils";
import type { PostListItem } from "@/types/post";

interface Props {
  post: PostListItem;
  variant?: "default" | "horizontal" | "compact" | "featured";
  className?: string;
}

export function PostCard({ post, variant = "default", className }: Props) {
  const isHorizontal = variant === "horizontal";
  const isCompact = variant === "compact";
  const isFeatured = variant === "featured";

  if (isCompact) {
    return (
      <Link href={`/post/${post.slug}`} className={cn("group flex items-start gap-3", className)}>
        {post.coverImage && (
          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-zinc-800">
            <Image
              src={post.coverImage}
              alt={post.title}
              width={64}
              height={64}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 dark:text-zinc-100 line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
            {post.title}
          </h3>
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1">
            {post.readingTime ? `${post.readingTime} min read` : ""} · {formatDate(post.publishedAt ?? new Date())}
          </p>
        </div>
      </Link>
    );
  }

  if (isHorizontal) {
    return (
      <Link
        href={`/post/${post.slug}`}
        className={cn("card-base card-hover group flex gap-5 p-4", className)}
      >
        {post.coverImage && (
          <div className="w-32 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-zinc-800">
            <Image
              src={post.coverImage}
              alt={post.title}
              width={128}
              height={96}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div>
            {post.category && (
              <span
                className="badge text-xs mb-2"
                style={{ backgroundColor: `${post.category.color}18`, color: post.category.color }}
              >
                {post.category.name}
              </span>
            )}
            <h3 className="font-semibold text-gray-900 dark:text-zinc-100 line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
              {post.title}
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-zinc-500">
            <span>{post.author.name}</span>
            <span>·</span>
            <span>{formatDate(post.publishedAt ?? new Date())}</span>
            {post.readingTime && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <ClockIcon className="w-3 h-3" />
                  {post.readingTime}m
                </span>
              </>
            )}
          </div>
        </div>
      </Link>
    );
  }

  // Default card
  return (
    <article className={cn("card-base card-hover group flex flex-col h-full", className)}>
      {/* Cover image */}
      {post.coverImage ? (
        <Link href={`/post/${post.slug}`} className="block overflow-hidden rounded-t-2xl aspect-[16/9] bg-gray-100 dark:bg-zinc-800">
          <Image
            src={post.coverImage}
            alt={post.title}
            width={640}
            height={360}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
      ) : (
        <div className="aspect-[16/9] rounded-t-2xl bg-gradient-to-br from-sky-50 to-indigo-50 dark:from-sky-950 dark:to-indigo-950 flex items-center justify-center">
          <span className="text-4xl opacity-20">✍️</span>
        </div>
      )}

      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Category badge */}
        {post.category && (
          <div>
            <span
              className="badge text-xs font-medium"
              style={{ backgroundColor: `${post.category.color}18`, color: post.category.color }}
            >
              {post.category.name}
            </span>
          </div>
        )}

        {/* Title */}
        <Link href={`/post/${post.slug}`}>
          <h2 className="font-display font-semibold text-gray-900 dark:text-zinc-50 leading-snug line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
            {post.title}
          </h2>
        </Link>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm text-gray-500 dark:text-zinc-400 line-clamp-2 leading-relaxed flex-1">
            {post.excerpt}
          </p>
        )}

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map(({ tag }) => (
              <Link key={tag.id} href={`/tag/${tag.slug}`} className="tag-pill text-xs">
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-zinc-800 mt-auto">
          <div className="flex items-center gap-2.5">
            {post.author.image ? (
              <Image
                src={post.author.image}
                alt={post.author.name ?? ""}
                width={28}
                height={28}
                className="rounded-full"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 text-xs font-medium">
                {post.author.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-gray-700 dark:text-zinc-300">{post.author.name}</p>
              <p className="text-xs text-gray-400 dark:text-zinc-500">{formatDate(post.publishedAt ?? new Date())}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-zinc-500">
            {post.readingTime && (
              <span className="flex items-center gap-1">
                <ClockIcon className="w-3 h-3" />
                {post.readingTime}m
              </span>
            )}
            <span className="flex items-center gap-1">
              <EyeIcon className="w-3 h-3" />
              {formatViews(post.viewCount)}
            </span>
            <span className="flex items-center gap-1">
              <HeartIcon className="w-3 h-3" />
              {post.likeCount}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
