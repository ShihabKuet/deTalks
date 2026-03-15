// app/(admin)/analytics/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { subDays } from "date-fns";
import { AnalyticsDashboard } from "@/components/admin/AnalyticsDashboard";

export const metadata: Metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const thirtyDaysAgo = subDays(new Date(), 30);

  const [
    topPosts,
    totalViews,
    totalComments,
    totalLikes,
    newSubscribers,
  ] = await Promise.all([
    db.post.findMany({
      where:   { status: "PUBLISHED" },
      select:  { id: true, title: true, slug: true, viewCount: true, likeCount: true, commentCount: true, publishedAt: true },
      orderBy: { viewCount: "desc" },
      take: 10,
    }),
    db.post.aggregate({ _sum: { viewCount: true } }),
    db.comment.count({ where: { status: "APPROVED" } }),
    db.like.count(),
    db.newsletter.count({ where: { subscribedAt: { gte: thirtyDaysAgo } } }),
  ]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Analytics</h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
          Traffic, engagement, and growth metrics
        </p>
      </div>

      <AnalyticsDashboard
        topPosts={topPosts as any}
        totalViews={totalViews._sum.viewCount ?? 0}
        totalComments={totalComments}
        totalLikes={totalLikes}
        newSubscribers={newSubscribers}
      />
    </div>
  );
}
