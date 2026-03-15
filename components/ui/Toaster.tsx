// components/ui/Toaster.tsx
"use client";

import { Toaster as Sonner } from "sonner";
import { useTheme } from "next-themes";

export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme as "light" | "dark" | "system"}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!bg-white dark:!bg-zinc-900 !border !border-gray-200 dark:!border-zinc-700 !text-gray-900 dark:!text-zinc-100 !shadow-lg !rounded-2xl !text-sm",
          description: "!text-gray-500 dark:!text-zinc-400 !text-xs",
          actionButton: "!bg-sky-500 !text-white !text-xs !rounded-lg",
          cancelButton: "!bg-gray-100 dark:!bg-zinc-800 !text-gray-600 !text-xs !rounded-lg",
        },
      }}
    />
  );
}

// Re-export so other files can: import { toast } from "@/components/ui/Toaster"
export { toast } from "sonner";
