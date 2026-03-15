// app/(admin)/dashboard/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { DashboardStats } from "@/components/admin/DashboardStats";
import { RecentPosts } from "@/components/admin/RecentPosts";
import { RecentComments } from "@/components/admin/RecentComments";
import { AnalyticsChart } from "@/components/admin/AnalyticsChart";
import { QuickActions } from "@/components/admin/QuickActions";

export const metadata: Metadata = { title: "Dashboard" };

async function getDashboardData() {
  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    totalComments,
    pendingComments,
    totalUsers,
    recentPosts,
    recentComments,
  ] = await Promise.all([
    db.post.count(),
    db.post.count({ where: { status: "PUBLISHED" } }),
    db.post.count({ where: { status: "DRAFT" } }),
    db.comment.count(),
    db.comment.count({ where: { status: "PENDING" } }),
    db.user.count(),
    db.post.findMany({
      take: 5,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { select: { name: true, image: true } },
        _count: { select: { comments: true } },
      },
    }),
    db.comment.findMany({
      take: 5,
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      include: {
        post: { select: { title: true, slug: true } },
        author: { select: { name: true, image: true } },
      },
    }),
  ]);

  return {
    stats: { totalPosts, publishedPosts, draftPosts, totalComments, pendingComments, totalUsers },
    recentPosts,
    recentComments,
  };
}

export default async function DashboardPage() {
  const { stats, recentPosts, recentComments } = await getDashboardData();

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
            Welcome back! Here's what's happening.
          </p>
        </div>
        <QuickActions />
      </div>

      {/* Stats grid */}
      <DashboardStats stats={stats} />

      {/* Charts + recent activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <AnalyticsChart />
        </div>
        <div className="space-y-6">
          <RecentComments comments={recentComments as any} />
        </div>
      </div>

      {/* Recent posts */}
      <RecentPosts posts={recentPosts as any} />
    </div>
  );
}
