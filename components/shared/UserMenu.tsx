// components/shared/UserMenu.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { UserIcon, LayoutDashboardIcon, BookmarkIcon, LogOutIcon, SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/user";

interface Props { user: SessionUser }

export function UserMenu({ user }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const isAdmin = ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"].includes(user.role ?? "");

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? ""}
            width={32}
            height={32}
            className="rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 dark:text-sky-400 text-sm font-semibold">
            {user.name?.[0]?.toUpperCase() ?? <UserIcon className="w-4 h-4" />}
          </div>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-52 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-2xl shadow-xl py-2 z-50 animate-slide-down">
          {/* User info */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-zinc-800">
            <p className="text-sm font-medium text-gray-900 dark:text-zinc-100 truncate">{user.name}</p>
            <p className="text-xs text-gray-400 dark:text-zinc-500 truncate">{user.email}</p>
          </div>

          {/* Links */}
          <div className="py-1">
            <Link href={`/author/${user.id}`} onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors">
              <UserIcon className="w-4 h-4" /> Profile
            </Link>
            <Link href="/bookmarks" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors">
              <BookmarkIcon className="w-4 h-4" /> Bookmarks
            </Link>
            {isAdmin && (
              <Link href="/admin/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors">
                <LayoutDashboardIcon className="w-4 h-4" /> Admin Panel
              </Link>
            )}
            <Link href="/settings" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-zinc-100 transition-colors">
              <SettingsIcon className="w-4 h-4" /> Settings
            </Link>
          </div>

          <div className="border-t border-gray-100 dark:border-zinc-800 py-1">
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
            >
              <LogOutIcon className="w-4 h-4" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
