// components/admin/UsersTable.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const ROLES = ["READER", "AUTHOR", "EDITOR", "ADMIN", "SUPER_ADMIN"] as const;
type Role = typeof ROLES[number];

const ROLE_STYLES: Record<Role, string> = {
  SUPER_ADMIN: "bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400",
  ADMIN:       "bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400",
  EDITOR:      "bg-violet-50 dark:bg-violet-950 text-violet-600 dark:text-violet-400",
  AUTHOR:      "bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400",
  READER:      "bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400",
};

interface Props { users: any[] }

export function UsersTable({ users }: Props) {
  const [updating, setUpdating] = useState<string | null>(null);

  const changeRole = async (id: string, role: Role) => {
    setUpdating(id);
    await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setUpdating(null);
    window.location.reload();
  };

  if (!users.length) {
    return (
      <div className="card-base p-16 text-center text-gray-400 dark:text-zinc-600">
        <p className="font-medium">No users found</p>
      </div>
    );
  }

  return (
    <div className="card-base overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 dark:bg-zinc-800/40 border-b border-gray-100 dark:border-zinc-800">
            {["User", "Role", "Posts", "Comments", "Joined", ""].map((h) => (
              <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/60">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors group">
              {/* User */}
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                  {user.image ? (
                    <Image src={user.image} alt="" width={32} height={32} className="rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 text-sm font-medium">
                      {user.name?.[0]?.toUpperCase() ?? "?"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800 dark:text-zinc-200 truncate">{user.name ?? "—"}</p>
                    <p className="text-xs text-gray-400 dark:text-zinc-500 truncate">{user.email}</p>
                  </div>
                </div>
              </td>

              {/* Role */}
              <td className="px-5 py-3.5">
                <select
                  value={user.role}
                  onChange={(e) => changeRole(user.id, e.target.value as Role)}
                  disabled={updating === user.id}
                  className={cn(
                    "text-xs font-medium px-2.5 py-1.5 rounded-lg border-0 cursor-pointer transition-all outline-none",
                    ROLE_STYLES[user.role as Role]
                  )}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r} className="bg-white dark:bg-zinc-900 text-gray-800 dark:text-zinc-200">
                      {r.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </td>

              {/* Posts */}
              <td className="px-5 py-3.5 tabular-nums text-gray-500 dark:text-zinc-400">
                {user._count?.posts ?? 0}
              </td>

              {/* Comments */}
              <td className="px-5 py-3.5 tabular-nums text-gray-500 dark:text-zinc-400">
                {user._count?.comments ?? 0}
              </td>

              {/* Joined */}
              <td className="px-5 py-3.5">
                <span className="text-xs text-gray-400 dark:text-zinc-500">
                  {format(new Date(user.createdAt), "MMM d, yyyy")}
                </span>
              </td>

              {/* Actions */}
              <td className="px-5 py-3.5">
                {updating === user.id && (
                  <div className="w-4 h-4 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
