// components/blog/CodeBlock.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { CopyIcon, CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  code:       string;
  language?:  string;
  filename?:  string;
  showLines?: boolean;
  className?: string;
}

export function CodeBlock({ code, language = "text", filename, showLines = false, className }: Props) {
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split("\n");

  return (
    <div className={cn("group relative rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 my-6", className)}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          {/* Traffic lights */}
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-amber-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
          </div>

          {/* Language / filename */}
          {filename ? (
            <span className="text-xs text-zinc-400 font-mono">{filename}</span>
          ) : language && language !== "text" ? (
            <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{language}</span>
          ) : null}
        </div>

        {/* Copy button */}
        <button
          onClick={copy}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all",
            copied
              ? "bg-emerald-900/50 text-emerald-400"
              : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
          )}
        >
          {copied ? (
            <><CheckIcon className="w-3 h-3" />Copied</>
          ) : (
            <><CopyIcon className="w-3 h-3" />Copy</>
          )}
        </button>
      </div>

      {/* Code body */}
      <div className="relative overflow-x-auto">
        <pre
          ref={preRef}
          className="text-sm font-mono leading-relaxed p-4 text-zinc-100 overflow-x-auto"
          style={{ tabSize: 2 }}
        >
          {showLines ? (
            <code>
              {lines.map((line, i) => (
                <span key={i} className="block">
                  <span className="select-none text-zinc-600 pr-4 text-right inline-block w-8 text-xs">
                    {i + 1}
                  </span>
                  {line || "\u00A0"}
                </span>
              ))}
            </code>
          ) : (
            <code>{code}</code>
          )}
        </pre>
      </div>
    </div>
  );
}
