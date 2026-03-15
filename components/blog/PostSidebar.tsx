// components/blog/PostSidebar.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ListIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface Props {
  post: any;
}

export function PostSidebar({ post }: Props) {
  const [toc, setToc] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // Build TOC from rendered headings
    const headings = document.querySelectorAll(".prose h1, .prose h2, .prose h3");
    const items: TocItem[] = [];

    headings.forEach((el) => {
      const id = el.id || el.textContent?.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "") || "";
      if (!el.id) el.id = id;
      items.push({
        id,
        text: el.textContent ?? "",
        level: parseInt(el.tagName[1]),
      });
    });

    setToc(items);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );

    toc.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [toc]);

  return (
    <div className="space-y-6">
      {/* Table of contents */}
      {toc.length > 2 && (
        <div className="card-base p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-zinc-200 mb-4">
            <ListIcon className="w-4 h-4 text-sky-500" />
            Table of Contents
          </h3>
          <nav className="space-y-1">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "block py-1 text-sm transition-colors rounded-lg hover:text-sky-600 dark:hover:text-sky-400",
                  item.level === 1 ? "pl-0" : item.level === 2 ? "pl-3" : "pl-6",
                  activeId === item.id
                    ? "text-sky-600 dark:text-sky-400 font-medium"
                    : "text-gray-500 dark:text-zinc-400"
                )}
              >
                {item.text}
              </a>
            ))}
          </nav>
        </div>
      )}

      {/* Author card */}
      <div className="card-base p-5">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-zinc-500 mb-4 uppercase tracking-wider text-xs">
          About the Author
        </h3>
        <div className="flex items-start gap-3">
          {post.author.image ? (
            <Image
              src={post.author.image}
              alt={post.author.name ?? ""}
              width={48}
              height={48}
              className="rounded-full flex-shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 font-semibold text-lg flex-shrink-0">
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
              <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1 leading-relaxed line-clamp-3">
                {post.author.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Series */}
      {post.series && (
        <div className="card-base p-5 border-l-4 border-sky-400">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-500 mb-2">Series</p>
          <p className="font-medium text-gray-900 dark:text-zinc-100 text-sm">{post.series.title}</p>
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1">
            Part {post.seriesOrder}
          </p>
          <Link
            href={`/series/${post.series.slug}`}
            className="text-xs text-sky-600 dark:text-sky-400 mt-3 inline-block hover:underline"
          >
            View all parts →
          </Link>
        </div>
      )}
    </div>
  );
}
