// components/blog/SearchPageClient.tsx
"use client";

import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  query: string;
  categories: Array<{ id: string; name: string; slug: string; color?: string | null }>;
  currentCategory?: string;
  currentLanguage?: string;
  currentSort?: string;
}

export function SearchPageClient({ query, categories, currentCategory, currentLanguage, currentSort }: Props) {
  const router = useRouter();
  const [input, setInput] = useState(query);

  const navigate = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const final = { q: input || query, ...params };
    Object.entries(final).forEach(([k, v]) => v && sp.set(k, v));
    router.push(`/search?${sp.toString()}`);
  };

  return (
    <div className="space-y-5">
      {/* Search input */}
      <div className="relative max-w-2xl">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <form
          onSubmit={(e) => { e.preventDefault(); navigate({}); }}
          className="flex gap-3"
        >
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search posts, tags, topics…"
            autoFocus
            className="input-base pl-11 py-3 text-base flex-1"
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>

      {/* Filters row */}
      {query && (
        <div className="flex flex-wrap gap-3 items-center">
          {/* Category filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => navigate({ category: undefined })}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all",
                !currentCategory
                  ? "bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300"
                  : "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700"
              )}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => navigate({ category: cat.slug })}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all",
                  currentCategory === cat.slug
                    ? "bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300"
                    : "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Language filter */}
          <select
            value={currentLanguage ?? ""}
            onChange={(e) => navigate({ language: e.target.value || undefined, category: currentCategory })}
            className="input-base py-1.5 w-auto text-xs"
          >
            <option value="">All languages</option>
            <option value="EN">English</option>
            <option value="BN">বাংলা</option>
          </select>

          {/* Sort */}
          <select
            value={currentSort ?? "latest"}
            onChange={(e) => navigate({ sortBy: e.target.value, category: currentCategory, language: currentLanguage })}
            className="input-base py-1.5 w-auto text-xs"
          >
            <option value="latest">Latest</option>
            <option value="popular">Most viewed</option>
            <option value="trending">Trending</option>
          </select>
        </div>
      )}
    </div>
  );
}
