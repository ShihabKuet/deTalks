// app/(admin)/dashboard/loading.tsx
import { DashboardStatsSkeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="skeleton h-7 w-40 rounded animate-pulse" />
      <DashboardStatsSkeleton />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 skeleton h-72 rounded-2xl animate-pulse" />
        <div className="skeleton h-72 rounded-2xl animate-pulse" />
      </div>
    </div>
  );
}
