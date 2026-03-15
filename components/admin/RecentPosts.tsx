// components/admin/RecentPosts.tsx
import Link from "next/link";
import { format } from "date-fns";
import { EditIcon, EyeIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  PUBLISHED: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950",
  DRAFT:     "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950",
  SCHEDULED: "text-sky-600 bg-sky-50 dark:text-sky-400 dark:bg-sky-950",
  ARCHIVED:  "text-gray-500 bg-gray-100 dark:text-zinc-400 dark:bg-zinc-800",
};

interface Props { posts: any[] }

export function RecentPosts({ posts }: Props) {
  return (
    <div className="card-base">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-zinc-800">
        <h3 className="font-semibold text-gray-900 dark:text-zinc-50 text-sm">Recent Posts</h3>
        <Link href="/admin/posts" className="text-xs text-sky-500 hover:text-sky-600 dark:hover:text-sky-400">
          View all →
        </Link>
      </div>
      <div className="divide-y divide-gray-50 dark:divide-zinc-800/60">
        {posts.map((post) => (
          <div key={post.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 group transition-colors">
            <div className="flex-1 min-w-0">
              <Link
                href={`/admin/posts/${post.id}`}
                className="text-sm font-medium text-gray-800 dark:text-zinc-200 hover:text-sky-600 dark:hover:text-sky-400 truncate block transition-colors"
              >
                {post.title}
              </Link>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={cn("text-xs px-1.5 py-0.5 rounded font-medium", STATUS_COLORS[post.status])}>
                  {post.status.toLowerCase()}
                </span>
                <span className="text-xs text-gray-400 dark:text-zinc-500">
                  {format(new Date(post.updatedAt), "MMM d")}
                </span>
                <span className="text-xs text-gray-400 dark:text-zinc-500">
                  💬 {post._count?.comments ?? 0}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Link href={`/admin/posts/${post.id}`} className="btn-icon w-7 h-7 rounded-lg">
                <EditIcon className="w-3 h-3" />
              </Link>
              {post.status === "PUBLISHED" && (
                <Link href={`/post/${post.slug}`} target="_blank" className="btn-icon w-7 h-7 rounded-lg">
                  <EyeIcon className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
