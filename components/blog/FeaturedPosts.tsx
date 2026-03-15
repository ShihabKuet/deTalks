// components/blog/FeaturedPosts.tsx
import { PostCard } from "./PostCard";
import type { PostListItem } from "@/types/post";

interface Props { posts: PostListItem[] }

export function FeaturedPosts({ posts }: Props) {
  if (posts.length === 0) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map((p) => <PostCard key={p.id} post={p} variant="featured" />)}
    </div>
  );
}
