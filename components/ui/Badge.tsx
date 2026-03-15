// components/ui/Badge.tsx
import { cn } from "@/lib/utils";

type Variant = "default" | "success" | "warning" | "danger" | "info" | "purple";

const VARIANTS: Record<Variant, string> = {
  default: "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400",
  success: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400",
  warning: "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400",
  danger:  "bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400",
  info:    "bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-400",
  purple:  "bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-400",
};

interface Props {
  children:   React.ReactNode;
  variant?:   Variant;
  size?:      "sm" | "md";
  dot?:       boolean;
  className?: string;
}

export function Badge({ children, variant = "default", size = "md", dot, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        VARIANTS[variant],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full flex-shrink-0",
            variant === "success" && "bg-emerald-500",
            variant === "warning" && "bg-amber-500",
            variant === "danger"  && "bg-red-500",
            variant === "info"    && "bg-sky-500",
            variant === "purple"  && "bg-violet-500",
            variant === "default" && "bg-gray-400"
          )}
        />
      )}
      {children}
    </span>
  );
}
