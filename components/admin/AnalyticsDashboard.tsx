// components/admin/AnalyticsDashboard.tsx
"use client";

import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { EyeIcon, HeartIcon, MessageCircleIcon, MailIcon, TrendingUpIcon } from "lucide-react";
import { AnalyticsChart } from "./AnalyticsChart";
import { formatViews, formatDate } from "@/lib/utils";

interface Props {
  topPosts:       any[];
  totalViews:     number;
  totalComments:  number;
  totalLikes:     number;
  newSubscribers: number;
}

const COLORS = ["#0ea5e9", "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#ef4444", "#14b8a6"];

export function AnalyticsDashboard({ topPosts, totalViews, totalComments, totalLikes, newSubscribers }: Props) {
  const kpis = [
    { label: "Total Views",      value: formatViews(totalViews),    icon: EyeIcon,            color: "text-sky-600 dark:text-sky-400",    bg: "bg-sky-50 dark:bg-sky-950" },
    { label: "Total Likes",      value: totalLikes.toLocaleString(),icon: HeartIcon,          color: "text-red-500 dark:text-red-400",    bg: "bg-red-50 dark:bg-red-950" },
    { label: "Total Comments",   value: totalComments.toLocaleString(), icon: MessageCircleIcon, color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-50 dark:bg-violet-950" },
    { label: "New Subscribers",  value: newSubscribers.toLocaleString(), icon: MailIcon,      color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950" },
  ];

  // Bar chart data from topPosts
  const barData = topPosts.slice(0, 8).map((p) => ({
    name: p.title.length > 22 ? p.title.slice(0, 22) + "…" : p.title,
    views: p.viewCount,
    likes: p.likeCount,
  }));

  // Pie: posts by engagement
  const pieData = topPosts.slice(0, 6).map((p) => ({
    name: p.title.length > 18 ? p.title.slice(0, 18) + "…" : p.title,
    value: p.viewCount,
  }));

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="card-base p-5 flex items-start gap-4">
            <div className={`p-2.5 rounded-xl ${k.bg}`}>
              <k.icon className={`w-5 h-5 ${k.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-zinc-400">{k.label}</p>
              <p className="text-2xl font-semibold tabular-nums text-gray-900 dark:text-zinc-50 mt-0.5">{k.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Traffic chart */}
      <AnalyticsChart />

      {/* Bar + Pie row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Bar chart: top posts by views */}
        <div className="xl:col-span-2 card-base p-5">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-zinc-200 mb-5 flex items-center gap-2">
            <TrendingUpIcon className="w-4 h-4 text-sky-500" />
            Top Posts by Views
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.4} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 12, border: "1px solid #e5e7eb", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                cursor={{ fill: "rgba(14,165,233,0.06)" }}
              />
              <Bar dataKey="views" name="Views" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={12} />
              <Bar dataKey="likes" name="Likes" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart: share of views */}
        <div className="card-base p-5">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-zinc-200 mb-5">Views Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="45%" innerRadius={52} outerRadius={82} paddingAngle={3} dataKey="value">
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => [formatViews(v), "Views"]}
                contentStyle={{ fontSize: 12, borderRadius: 12, border: "1px solid #e5e7eb" }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top posts table */}
      <div className="card-base overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-zinc-200">Top Performing Posts</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-zinc-800/40 border-b border-gray-100 dark:border-zinc-800">
              {["Post", "Published", "Views", "Likes", "Comments"].map((h) => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/60">
            {topPosts.map((p, i) => (
              <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-gray-300 dark:text-zinc-600 w-4">{i + 1}</span>
                    <Link
                      href={`/post/${p.slug}`}
                      target="_blank"
                      className="font-medium text-gray-800 dark:text-zinc-200 hover:text-sky-600 dark:hover:text-sky-400 transition-colors line-clamp-1 max-w-xs"
                    >
                      {p.title}
                    </Link>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs text-gray-400 dark:text-zinc-500">
                  {p.publishedAt ? formatDate(p.publishedAt) : "—"}
                </td>
                <td className="px-5 py-3.5 tabular-nums text-gray-700 dark:text-zinc-300 font-medium">
                  {formatViews(p.viewCount)}
                </td>
                <td className="px-5 py-3.5 tabular-nums text-gray-500 dark:text-zinc-400">
                  {p.likeCount}
                </td>
                <td className="px-5 py-3.5 tabular-nums text-gray-500 dark:text-zinc-400">
                  {p.commentCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
