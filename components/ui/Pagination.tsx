// components/ui/Pagination.tsx
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string>;
}

function buildUrl(basePath: string, page: number, searchParams?: Record<string, string>) {
  const params = new URLSearchParams({ ...(searchParams ?? {}), page: String(page) });
  return `${basePath}?${params.toString()}`;
}

export function Pagination({ page, totalPages, basePath, searchParams }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-10" aria-label="Pagination">
      {/* Previous */}
      {page > 1 ? (
        <Link
          href={buildUrl(basePath, page - 1, searchParams)}
          className="btn-icon w-9 h-9 rounded-xl border border-gray-200 dark:border-zinc-700"
          aria-label="Previous page"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </Link>
      ) : (
        <span className="btn-icon w-9 h-9 rounded-xl border border-gray-100 dark:border-zinc-800 opacity-40 cursor-not-allowed">
          <ChevronLeftIcon className="w-4 h-4" />
        </span>
      )}

      {/* Page numbers */}
      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} className="w-9 h-9 flex items-center justify-center text-sm text-gray-400 dark:text-zinc-500">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildUrl(basePath, p, searchParams)}
            className={cn(
              "w-9 h-9 flex items-center justify-center rounded-xl text-sm font-medium transition-all",
              p === page
                ? "bg-sky-500 text-white shadow-sm shadow-sky-200 dark:shadow-sky-900"
                : "border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-zinc-400 hover:border-sky-300 dark:hover:border-sky-700 hover:text-sky-600 dark:hover:text-sky-400"
            )}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </Link>
        )
      )}

      {/* Next */}
      {page < totalPages ? (
        <Link
          href={buildUrl(basePath, page + 1, searchParams)}
          className="btn-icon w-9 h-9 rounded-xl border border-gray-200 dark:border-zinc-700"
          aria-label="Next page"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </Link>
      ) : (
        <span className="btn-icon w-9 h-9 rounded-xl border border-gray-100 dark:border-zinc-800 opacity-40 cursor-not-allowed">
          <ChevronRightIcon className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
