// components/editor/RichTextEditor.tsx
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Color from "@tiptap/extension-color";
import TextStyle from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import Youtube from "@tiptap/extension-youtube";
import CharacterCount from "@tiptap/extension-character-count";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import { common, createLowlight } from "lowlight";
import { EditorToolbar } from "./EditorToolbar";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

const lowlight = createLowlight(common);

interface Props {
  content?: string;
  onChange?: (json: string, html: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
}

export function RichTextEditor({
  content,
  onChange,
  placeholder = "Start writing your story...",
  className,
  readOnly = false,
}: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4] },
      }),
      Image.configure({ allowBase64: true, inline: false }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: "text-sky-600 underline" } }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: { class: "not-prose rounded-xl overflow-hidden" },
      }),
      Color,
      TextStyle,
      Highlight.configure({ multicolor: true }),
      Youtube.configure({ width: "100%", modestBranding: true }),
      CharacterCount,
      Placeholder.configure({ placeholder }),
      Typography,
    ],
    content: content ? JSON.parse(content) : "",
    editable: !readOnly,
    editorProps: {
      attributes: {
        class: cn(
          "prose-blog min-h-[480px] px-2 py-4 focus:outline-none",
          "prose lg:prose-lg dark:prose-invert max-w-none"
        ),
      },
    },
    onUpdate: ({ editor }) => {
      if (onChange) {
        onChange(
          JSON.stringify(editor.getJSON()),
          editor.getHTML()
        );
      }
    },
  });

  // Sync external content changes
  useEffect(() => {
    if (editor && content) {
      const currentJson = JSON.stringify(editor.getJSON());
      if (currentJson !== content) {
        editor.commands.setContent(JSON.parse(content), false);
      }
    }
  }, [editor, content]);

  if (!editor) return null;

  return (
    <div className={cn("border border-gray-200 dark:border-zinc-700 rounded-2xl overflow-hidden", className)}>
      {!readOnly && <EditorToolbar editor={editor} />}
      <div className="bg-white dark:bg-zinc-900">
        <EditorContent editor={editor} />
      </div>
      {!readOnly && (
        <div className="flex items-center justify-end px-4 py-2 border-t border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
          <span className="text-xs text-gray-400 dark:text-zinc-500 tabular-nums">
            {editor.storage.characterCount.characters()} chars ·{" "}
            {editor.storage.characterCount.words()} words
          </span>
        </div>
      )}
    </div>
  );
}
