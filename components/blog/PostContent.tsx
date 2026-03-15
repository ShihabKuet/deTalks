// components/blog/PostContent.tsx
"use client";

import { useEffect, useRef } from "react";
import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Highlight from "@tiptap/extension-highlight";
import Youtube from "@tiptap/extension-youtube";
import Typography from "@tiptap/extension-typography";
import { common, createLowlight } from "lowlight";
import { cn } from "@/lib/utils";

const lowlight = createLowlight(common);

interface Props {
  post: {
    content: string;
    contentBn?: string | null;
    language: string;
  };
  className?: string;
}

function renderContent(jsonString: string): string {
  try {
    const json = JSON.parse(jsonString);
    return generateHTML(json, [
      StarterKit.configure({ codeBlock: false }),
      Image,
      Link,
      Table,
      TableRow,
      TableHeader,
      TableCell,
      CodeBlockLowlight.configure({ lowlight }),
      Highlight,
      Youtube,
      Typography,
    ]);
  } catch {
    return jsonString; // fallback: render as-is (might be raw HTML)
  }
}

export function PostContent({ post, className }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);
  const html = renderContent(post.content);
  const htmlBn = post.contentBn ? renderContent(post.contentBn) : null;

  // Add copy buttons to code blocks after render
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    el.querySelectorAll("pre code").forEach((block) => {
      const pre = block.parentElement;
      if (!pre || pre.querySelector(".copy-btn")) return;

      const btn = document.createElement("button");
      btn.className = "copy-btn absolute top-3 right-3 px-2 py-1 text-xs rounded bg-zinc-700 text-zinc-300 hover:bg-zinc-600 transition-colors";
      btn.textContent = "Copy";
      btn.onclick = async () => {
        await navigator.clipboard.writeText(block.textContent ?? "");
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = "Copy"), 1800);
      };

      pre.style.position = "relative";
      pre.appendChild(btn);
    });
  }, [html]);

  return (
    <div className={cn("container-narrow", className)} ref={contentRef}>
      {/* English content */}
      <div
        className="prose-blog prose dark:prose-invert lg:prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Bengali content */}
      {htmlBn && (
        <div className="mt-12 pt-10 border-t border-gray-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm font-medium text-gray-400 dark:text-zinc-500">🇧🇩</span>
            <span className="text-sm font-medium text-gray-500 dark:text-zinc-400">বাংলা অনুবাদ</span>
          </div>
          <div
            className="prose-blog prose dark:prose-invert lg:prose-lg max-w-none font-bengali"
            dangerouslySetInnerHTML={{ __html: htmlBn }}
          />
        </div>
      )}
    </div>
  );
}
