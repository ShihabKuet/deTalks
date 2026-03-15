// components/admin/AdminHeader.tsx
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { BellIcon, ExternalLinkIcon } from "lucide-react";
import { UserMenu } from "@/components/shared/UserMenu";
import type { SessionUser } from "@/types/user";

const BREADCRUMBS: Record<string, string> = {
  "/admin/dashboard":   "Dashboard",
  "/admin/posts":       "Posts",
  "/admin/posts/new":   "New Post",
  "/admin/media":       "Media Library",
  "/admin/comments":    "Comments",
  "/admin/analytics":   "Analytics",
  "/admin/settings":    "Settings",
  "/admin/users":       "Users",
  "/admin/categories":  "Categories",
  "/admin/tags":        "Tags",
  "/admin/series":      "Series",
};

interface Props { user: SessionUser }

export function AdminHeader({ user }: Props) {
  const pathname = usePathname();
  const title = BREADCRUMBS[pathname] ?? "Admin";

  return (
    <header className="h-16 shrink-0 border-b border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center gap-4 px-6">
      {/* Page title */}
      <h1 className="text-base font-semibold text-gray-900 dark:text-zinc-50 flex-1">{title}</h1>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* View site */}
        <Link
          href="/"
          target="_blank"
          className="btn-ghost text-xs gap-1.5 py-1.5 px-3"
        >
          <ExternalLinkIcon className="w-3.5 h-3.5" />
          View Site
        </Link>

        {/* Notifications */}
        <button className="btn-icon relative" aria-label="Notifications">
          <BellIcon className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
        </button>

        {/* User */}
        <UserMenu user={user} />
      </div>
    </header>
  );
}
