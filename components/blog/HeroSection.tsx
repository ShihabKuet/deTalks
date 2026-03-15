// components/blog/HeroSection.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { PostListItem } from "@/types/post";

interface Props {
  posts: PostListItem[];
}

export function HeroSection({ posts }: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || posts.length <= 1) return;
    const id = setInterval(() => setActive((a) => (a + 1) % posts.length), 5500);
    return () => clearInterval(id);
  }, [paused, posts.length]);

  if (posts.length === 0) return null;

  const post = posts[active];

  return (
    <section
      className="relative min-h-[520px] md:min-h-[600px] bg-gray-950 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background image with overlay */}
      <div className="absolute inset-0 transition-opacity duration-700">
        {post.coverImage ? (
          <>
            <Image
              src={post.coverImage}
              alt=""
              fill
              priority
              className="object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-sky-950 via-indigo-950 to-gray-950" />
        )}
      </div>

      {/* Content */}
      <div className="relative container-blog flex flex-col justify-end min-h-[520px] md:min-h-[600px] py-16">
        <div className="max-w-2xl animate-slide-up" key={post.id}>
          {/* Category */}
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-4 transition-opacity hover:opacity-80"
              style={{ backgroundColor: `${post.category.color}30`, color: post.category.color }}
            >
              {post.category.name}
            </Link>
          )}

          {/* Title */}
          <Link href={`/post/${post.slug}`}>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight mb-4 hover:text-sky-300 transition-colors text-balance">
              {post.title}
            </h1>
          </Link>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-gray-300 text-base md:text-lg mb-6 line-clamp-2 leading-relaxed">
              {post.excerpt}
            </p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              {post.author.image && (
                <Image
                  src={post.author.image}
                  alt={post.author.name ?? ""}
                  width={28}
                  height={28}
                  className="rounded-full border border-white/20"
                />
              )}
              <span className="text-gray-200">{post.author.name}</span>
            </div>
            <span>·</span>
            <span>{formatDate(post.publishedAt ?? new Date())}</span>
            {post.readingTime && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <ClockIcon className="w-3.5 h-3.5" />
                  {post.readingTime} min read
                </span>
              </>
            )}

            <Link
              href={`/post/${post.slug}`}
              className="flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium transition-colors ml-2"
            >
              Read more <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Slide controls */}
        {posts.length > 1 && (
          <div className="absolute bottom-6 right-6 flex items-center gap-3">
            {/* Dots */}
            <div className="flex gap-1.5">
              {posts.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={cn(
                    "rounded-full transition-all duration-300",
                    i === active
                      ? "w-6 h-2 bg-sky-400"
                      : "w-2 h-2 bg-white/30 hover:bg-white/60"
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            {/* Prev / Next */}
            <div className="flex gap-1">
              <button
                onClick={() => setActive((a) => (a - 1 + posts.length) % posts.length)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActive((a) => (a + 1) % posts.length)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
