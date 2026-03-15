// components/ui/Avatar.tsx
import Image from "next/image";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

const SIZES: Record<Size, { cls: string; px: number }> = {
  xs: { cls: "w-6 h-6 text-xs",   px: 24 },
  sm: { cls: "w-8 h-8 text-sm",   px: 32 },
  md: { cls: "w-10 h-10 text-sm", px: 40 },
  lg: { cls: "w-12 h-12 text-base",px: 48 },
  xl: { cls: "w-16 h-16 text-xl", px: 64 },
};

interface Props {
  src?:       string | null;
  name?:      string | null;
  size?:      Size;
  className?: string;
  ring?:      boolean;
}

export function Avatar({ src, name, size = "md", className, ring }: Props) {
  const { cls, px } = SIZES[size];
  const initial = name?.[0]?.toUpperCase() ?? "?";

  return (
    <div
      className={cn(
        cls,
        "rounded-full flex-shrink-0 overflow-hidden flex items-center justify-center",
        !src && "bg-sky-100 dark:bg-sky-900 text-sky-600 dark:text-sky-400 font-semibold",
        ring && "ring-2 ring-white dark:ring-zinc-900",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={name ?? "Avatar"}
          width={px}
          height={px}
          className="object-cover w-full h-full"
        />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
}
