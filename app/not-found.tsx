// app/not-found.tsx
import Link from "next/link";
import { HomeIcon, SearchIcon } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 px-4">
      <div className="text-center max-w-md">
        <div className="font-display text-[120px] font-bold leading-none text-gray-100 dark:text-zinc-800 select-none mb-4">
          404
        </div>
        <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-zinc-50 mb-3">
          Page not found
        </h1>
        <p className="text-gray-500 dark:text-zinc-400 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            <HomeIcon className="w-4 h-4" />
            Back home
          </Link>
          <Link href="/search" className="btn-secondary">
            <SearchIcon className="w-4 h-4" />
            Search posts
          </Link>
        </div>
      </div>
    </div>
  );
}
