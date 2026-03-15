// app/error.tsx
"use client";

import { useEffect } from "react";
import { RefreshCwIcon } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="text-5xl mb-5">⚠️</div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-zinc-50 mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6">
          {error.message || "An unexpected error occurred."}
        </p>
        <button onClick={reset} className="btn-primary">
          <RefreshCwIcon className="w-4 h-4" />
          Try again
        </button>
      </div>
    </div>
  );
}
