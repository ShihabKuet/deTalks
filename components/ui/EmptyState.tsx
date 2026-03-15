// components/ui/EmptyState.tsx
import { cn } from "@/lib/utils";

interface Props {
  icon?:        React.ReactNode;
  emoji?:       string;
  title:        string;
  description?: string;
  action?:      React.ReactNode;
  className?:   string;
}

export function EmptyState({ icon, emoji, title, description, action, className }: Props) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-20 px-6", className)}>
      {emoji && (
        <div className="text-5xl mb-5 select-none">{emoji}</div>
      )}
      {icon && !emoji && (
        <div className="mb-5 text-gray-200 dark:text-zinc-700">{icon}</div>
      )}
      <h3 className="text-base font-semibold text-gray-700 dark:text-zinc-300 mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-gray-400 dark:text-zinc-500 max-w-sm leading-relaxed mb-6">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
