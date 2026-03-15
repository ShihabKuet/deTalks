// app/(admin)/notifications/page.tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";
import { db } from "@/lib/db/client";
import { formatRelativeDate } from "@/lib/utils";
import { BellIcon, CheckCheckIcon } from "lucide-react";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin");

  const notifications = await db.notification.findMany({
    where:   { userId: user.id },
    orderBy: { createdAt: "desc" },
    take:    50,
  });

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50 flex items-center gap-2">
            <BellIcon className="w-6 h-6 text-sky-500" />
            Notifications
          </h1>
          {unread > 0 && (
            <p className="text-sm text-amber-500 mt-0.5">{unread} unread</p>
          )}
        </div>
        {unread > 0 && (
          <form action="/api/notifications/mark-read" method="POST">
            <button
              type="submit"
              className="btn-secondary py-2 text-sm gap-2"
            >
              <CheckCheckIcon className="w-4 h-4" />
              Mark all read
            </button>
          </form>
        )}
      </div>

      <div className="card-base overflow-hidden divide-y divide-gray-50 dark:divide-zinc-800/60">
        {notifications.length === 0 ? (
          <div className="p-16 text-center text-gray-400 dark:text-zinc-600">
            <BellIcon className="w-8 h-8 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No notifications yet</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-4 px-5 py-4 transition-colors ${
                !n.read ? "bg-sky-50/40 dark:bg-sky-950/20" : ""
              }`}
            >
              {!n.read && (
                <div className="w-2 h-2 rounded-full bg-sky-500 shrink-0 mt-2" />
              )}
              <div className={`flex-1 min-w-0 ${n.read ? "ml-6" : ""}`}>
                <p className="text-sm font-medium text-gray-800 dark:text-zinc-200">{n.title}</p>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-0.5">{n.body}</p>
                {n.link && (
                  <a
                    href={n.link}
                    className="text-xs text-sky-500 hover:underline mt-1 inline-block"
                  >
                    View →
                  </a>
                )}
              </div>
              <span className="text-xs text-gray-400 dark:text-zinc-500 shrink-0">
                {formatRelativeDate(n.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
