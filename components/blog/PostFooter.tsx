// components/blog/PostFooter.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { HeartIcon, Share2Icon, BookmarkIcon, TwitterIcon, LinkIcon, FacebookIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

interface Props {
  post: any;
}

export function PostFooter({ post }: Props) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount ?? 0);
  const [bookmarked, setBookmarked] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const postUrl = `${process.env.NEXT_PUBLIC_APP_URL}/post/${post.slug}`;

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLikeCount((c: number) => c + 1);
    await fetch(`/api/posts/${post.id}/like`, { method: "POST" }).catch(() => {
      setLiked(false);
      setLikeCount((c: number) => c - 1);
    });
  };

  const handleBookmark = async () => {
    if (!session) return;
    setBookmarked(!bookmarked);
    await fetch(`/api/posts/${post.id}/bookmark`, {
      method: bookmarked ? "DELETE" : "POST",
    }).catch(() => setBookmarked(bookmarked));
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(postUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container-narrow mt-10 pt-8 border-t border-gray-100 dark:border-zinc-800 space-y-6">
      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {post.tags.map(({ tag }: any) => (
            <Link key={tag.id} href={`/tag/${tag.slug}`} className="tag-pill">
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Like */}
          <button
            onClick={handleLike}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all",
              liked
                ? "bg-red-50 dark:bg-red-950 text-red-500 dark:text-red-400"
                : "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-500"
            )}
          >
            <HeartIcon className={cn("w-4 h-4", liked && "fill-current")} />
            <span>{likeCount}</span>
          </button>

          {/* Bookmark */}
          <button
            onClick={handleBookmark}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all",
              bookmarked
                ? "bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400"
                : "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-sky-50 dark:hover:bg-sky-950 hover:text-sky-600"
            )}
          >
            <BookmarkIcon className={cn("w-4 h-4", bookmarked && "fill-current")} />
            {bookmarked ? "Saved" : "Save"}
          </button>
        </div>

        {/* Share */}
        <div className="relative">
          <button
            onClick={() => setShareOpen(!shareOpen)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700 transition-all"
          >
            <Share2Icon className="w-4 h-4" />
            Share
          </button>

          {shareOpen && (
            <div className="absolute bottom-12 right-0 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-2xl shadow-xl p-2 flex flex-col gap-1 min-w-[160px] z-20 animate-slide-up">
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(postUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <TwitterIcon className="w-4 h-4 text-sky-400" />
                Twitter / X
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <FacebookIcon className="w-4 h-4 text-blue-500" />
                Facebook
              </a>
              <button
                onClick={copyLink}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-left"
              >
                <LinkIcon className="w-4 h-4 text-gray-400" />
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
