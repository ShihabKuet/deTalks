// app/(public)/loading.tsx
import { PostGridSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="container-blog py-12">
      <div className="skeleton h-8 w-40 rounded mb-8 animate-pulse" />
      <PostGridSkeleton count={9} />
    </div>
  );
}
