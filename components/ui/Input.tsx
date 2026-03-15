// components/ui/Input.tsx
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:    string;
  error?:    string;
  hint?:     string;
  icon?:     React.ReactNode;
  trailing?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, icon, trailing, className, id, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5"
        >
          {label}
          {props.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500 pointer-events-none">
            {icon}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full px-4 py-2.5 rounded-xl text-sm",
            "bg-gray-50 dark:bg-zinc-900",
            "border border-gray-200 dark:border-zinc-700",
            "text-gray-900 dark:text-zinc-100",
            "placeholder-gray-400 dark:placeholder-zinc-500",
            "focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            "transition-all duration-150",
            error && "border-red-400 dark:border-red-600 focus:ring-red-500",
            icon && "pl-10",
            trailing && "pr-10",
            className
          )}
          {...props}
        />

        {trailing && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-500">
            {trailing}
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
      {hint && !error && (
        <p className="mt-1.5 text-xs text-gray-400 dark:text-zinc-500">{hint}</p>
      )}
    </div>
  );
});

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?:  string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, className, id, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5"
        >
          {label}
          {props.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          "w-full px-4 py-2.5 rounded-xl text-sm",
          "bg-gray-50 dark:bg-zinc-900",
          "border border-gray-200 dark:border-zinc-700",
          "text-gray-900 dark:text-zinc-100",
          "placeholder-gray-400 dark:placeholder-zinc-500",
          "focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          "resize-none transition-all duration-150",
          error && "border-red-400 dark:border-red-600 focus:ring-red-500",
          className
        )}
        {...props}
      />

      {error && (
        <p className="mt-1.5 text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
      {hint && !error && (
        <p className="mt-1.5 text-xs text-gray-400 dark:text-zinc-500">{hint}</p>
      )}
    </div>
  );
});
