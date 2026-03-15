// components/ui/Button.tsx
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size    = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary:   "bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white shadow-sm hover:shadow focus-visible:ring-sky-500",
  secondary: "bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300",
  ghost:     "hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-zinc-400",
  danger:    "bg-red-500 hover:bg-red-600 text-white shadow-sm",
  outline:   "border border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600 text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800/50",
};

const SIZES: Record<Size, string> = {
  sm:   "h-8 px-3 text-xs rounded-lg gap-1.5",
  md:   "h-10 px-4 text-sm rounded-xl gap-2",
  lg:   "h-12 px-6 text-base rounded-xl gap-2.5",
  icon: "h-9 w-9 rounded-xl",
};

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  Variant;
  size?:     Size;
  loading?:  boolean;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", loading, disabled, children, className, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950",
        "disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <>
          <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </button>
  );
});
