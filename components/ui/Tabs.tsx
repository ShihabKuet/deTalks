// components/ui/Tabs.tsx
"use client";

import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";

interface TabsContextValue {
  active: string;
  set:    (v: string) => void;
}

const Ctx = createContext<TabsContextValue>({ active: "", set: () => {} });

interface TabsProps {
  defaultValue: string;
  children:     React.ReactNode;
  className?:   string;
  onChange?:    (v: string) => void;
}

export function Tabs({ defaultValue, children, className, onChange }: TabsProps) {
  const [active, setActive] = useState(defaultValue);

  const set = (v: string) => {
    setActive(v);
    onChange?.(v);
  };

  return (
    <Ctx.Provider value={{ active, set }}>
      <div className={className}>{children}</div>
    </Ctx.Provider>
  );
}

export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1 p-1",
        "bg-gray-100 dark:bg-zinc-800/60 rounded-xl",
        className
      )}
    >
      {children}
    </div>
  );
}

interface TabsTriggerProps {
  value:      string;
  children:   React.ReactNode;
  className?: string;
  disabled?:  boolean;
}

export function TabsTrigger({ value, children, className, disabled }: TabsTriggerProps) {
  const { active, set } = useContext(Ctx);
  const isActive = active === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
      onClick={() => set(value)}
      className={cn(
        "flex-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isActive
          ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-zinc-100 shadow-sm"
          : "text-gray-500 dark:text-zinc-400 hover:text-gray-700 dark:hover:text-zinc-200",
        className
      )}
    >
      {children}
    </button>
  );
}

interface TabsContentProps {
  value:      string;
  children:   React.ReactNode;
  className?: string;
}

export function TabsContent({ value, children, className }: TabsContentProps) {
  const { active } = useContext(Ctx);
  if (active !== value) return null;
  return (
    <div role="tabpanel" className={className}>
      {children}
    </div>
  );
}
