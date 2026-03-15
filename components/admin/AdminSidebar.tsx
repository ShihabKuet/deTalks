// components/admin/AdminSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboardIcon, FileTextIcon, ImageIcon, MessageSquareIcon,
  SettingsIcon, BarChart3Icon, TagIcon, FolderIcon, UsersIcon,
  BellIcon, BookOpenIcon, PlusIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { SessionUser } from "@/types/user";

interface Props { user: SessionUser }

const navGroups = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard",  href: "/admin/dashboard",  icon: LayoutDashboardIcon },
      { label: "Analytics",  href: "/admin/analytics",  icon: BarChart3Icon },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "All Posts",   href: "/admin/posts",            icon: FileTextIcon },
      { label: "New Post",    href: "/admin/posts/new",         icon: PlusIcon },
      { label: "Categories",  href: "/admin/categories",        icon: FolderIcon },
      { label: "Tags",        href: "/admin/tags",              icon: TagIcon },
      { label: "Series",      href: "/admin/series",            icon: BookOpenIcon },
      { label: "Media",       href: "/admin/media",             icon: ImageIcon },
    ],
  },
  {
    label: "Engagement",
    items: [
      { label: "Comments",      href: "/admin/comments",       icon: MessageSquareIcon },
      { label: "Notifications", href: "/admin/notifications",  icon: BellIcon },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Users",     href: "/admin/users",    icon: UsersIcon },
      { label: "Settings",  href: "/admin/settings", icon: SettingsIcon },
    ],
  },
];

export function AdminSidebar({ user }: Props) {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col h-screen sticky top-0 border-r border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-gray-100 dark:border-zinc-800">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center text-white text-xs font-bold">
            B
          </span>
          <span className="font-semibold text-gray-800 dark:text-zinc-100 text-sm">
            {siteConfig.name}
          </span>
        </Link>
        <span className="ml-auto text-xs px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 font-medium">
          Admin
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-zinc-500">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  item.href === "/admin/dashboard"
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn("admin-nav-item", isActive && "active")}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-gray-100 dark:border-zinc-800">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-zinc-800">
          {user.image ? (
            <img src={user.image} alt="" className="w-7 h-7 rounded-full object-cover" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 dark:text-sky-400 text-xs font-semibold">
              {user.name?.[0]?.toUpperCase() ?? "U"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-800 dark:text-zinc-200 truncate">
              {user.name ?? "User"}
            </p>
            <p className="text-xs text-gray-400 dark:text-zinc-500 capitalize">{user.role?.toLowerCase()}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
