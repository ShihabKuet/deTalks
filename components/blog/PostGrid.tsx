// components/blog/PostGrid.tsx
import { PostCard } from "./PostCard";
import type { PostListItem } from "@/types/post";

interface Props {
  posts: PostListItem[];
  columns?: 2 | 3;
}

export function PostGrid({ posts, columns = 3 }: Props) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400 dark:text-zinc-600">
        <p className="text-4xl mb-4">📭</p>
        <p className="text-lg font-medium">No posts found</p>
        <p className="text-sm mt-1">Check back soon for new content.</p>
      </div>
    );
  }

  return (
    <div
      className={
        columns === 2
          ? "grid grid-cols-1 sm:grid-cols-2 gap-6"
          : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
      }
    >
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
