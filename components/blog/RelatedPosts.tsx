// components/blog/RelatedPosts.tsx
import { PostCard } from "./PostCard";
import type { PostListItem } from "@/types/post";

interface Props { posts: PostListItem[] }

export function RelatedPosts({ posts }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
