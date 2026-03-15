// components/admin/DashboardStats.tsx
import { FileTextIcon, EyeIcon, MessageSquareIcon, UsersIcon, TrendingUpIcon, ClockIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Stats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalComments: number;
  pendingComments: number;
  totalUsers: number;
}

interface Props { stats: Stats }

export function DashboardStats({ stats }: Props) {
  const cards = [
    {
      label: "Total Posts",
      value: stats.totalPosts,
      sub: `${stats.publishedPosts} published · ${stats.draftPosts} drafts`,
      icon: FileTextIcon,
      color: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-50 dark:bg-sky-950",
    },
    {
      label: "Comments",
      value: stats.totalComments,
      sub: stats.pendingComments > 0 ? `${stats.pendingComments} pending review` : "All approved",
      icon: MessageSquareIcon,
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-950",
      alert: stats.pendingComments > 0,
    },
    {
      label: "Total Users",
      value: stats.totalUsers,
      sub: "Registered accounts",
      icon: UsersIcon,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      label: "Avg. Read Time",
      value: "4 min",
      sub: "Across all posts",
      icon: ClockIcon,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="card-base p-5 flex items-start gap-4"
        >
          <div className={cn("p-2.5 rounded-xl", card.bg)}>
            <card.icon className={cn("w-5 h-5", card.color)} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-gray-500 dark:text-zinc-400 mb-1">{card.label}</p>
            <p className="text-2xl font-semibold text-gray-900 dark:text-zinc-50 tabular-nums">
              {typeof card.value === "number" ? card.value.toLocaleString() : card.value}
            </p>
            <p className={cn("text-xs mt-0.5", card.alert ? "text-amber-500" : "text-gray-400 dark:text-zinc-500")}>
              {card.sub}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
