// components/admin/PostsFilter.tsx
"use client";

import { useRouter, usePathname } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import type { PostStatus } from "@/types/post";

const STATUSES: { label: string; value: PostStatus | "" }[] = [
  { label: "All",       value: "" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Draft",     value: "DRAFT" },
  { label: "Scheduled", value: "SCHEDULED" },
  { label: "Archived",  value: "ARCHIVED" },
];

interface Props {
  currentStatus?: PostStatus;
  currentSearch?: string;
}

export function PostsFilter({ currentStatus, currentSearch }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(currentSearch ?? "");

  const update = useCallback(
    (params: Record<string, string>) => {
      const sp = new URLSearchParams();
      if (search) sp.set("search", search);
      if (currentStatus) sp.set("status", currentStatus);
      Object.entries(params).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
      sp.delete("page");
      router.push(`${pathname}?${sp.toString()}`);
    },
    [router, pathname, search, currentStatus]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    update({ search });
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Status tabs */}
      <div className="flex items-center gap-1 bg-gray-100 dark:bg-zinc-800/60 rounded-xl p-1 overflow-x-auto scrollbar-hide">
        {STATUSES.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => update({ status: value })}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all",
              (currentStatus ?? "") === value
                ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-zinc-100 shadow-sm"
                : "text-gray-500 dark:text-zinc-400 hover:text-gray-700 dark:hover:text-zinc-200"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 sm:max-w-sm ml-auto">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts…"
            className="input-base pl-9 py-2"
          />
        </div>
        <button type="submit" className="btn-secondary py-2">Search</button>
      </form>
    </div>
  );
}
