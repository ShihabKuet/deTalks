// components/blog/CommentSection.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { formatRelativeDate } from "@/lib/utils";
import { MessageCircleIcon, ReplyIcon, SendIcon } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author?: { id: string; name?: string | null; image?: string | null };
  guestName?: string | null;
  replies?: Comment[];
  _count?: { likes: number };
}

interface Props {
  postId: string;
  postSlug: string;
}

function CommentAvatar({ author, guestName }: { author?: any; guestName?: string | null }) {
  const name = author?.name ?? guestName ?? "Guest";
  if (author?.image) {
    return <Image src={author.image} alt={name} width={36} height={36} className="rounded-full" />;
  }
  return (
    <div className="w-9 h-9 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 dark:text-sky-400 text-sm font-semibold flex-shrink-0">
      {name[0]?.toUpperCase()}
    </div>
  );
}

function CommentForm({
  postId,
  parentId,
  onSuccess,
  compact = false,
}: {
  postId: string;
  parentId?: string;
  onSuccess: (comment: Comment) => void;
  compact?: boolean;
}) {
  const { data: session } = useSession();
  const [text, setText] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, parentId, content: text, guestName, guestEmail }),
      });
      if (!res.ok) throw new Error();
      const { data } = await res.json();
      onSuccess(data);
      setText("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={compact ? "mt-3" : "mb-8"}>
      {!session && !compact && (
        <div className="grid grid-cols-2 gap-3 mb-3">
          <input
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Your name *"
            className="input-base"
          />
          <input
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            type="email"
            placeholder="Email (optional)"
            className="input-base"
          />
        </div>
      )}
      <div className="flex gap-3 items-start">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={compact ? "Write a reply…" : "Share your thoughts…"}
          rows={compact ? 2 : 3}
          className="input-base resize-none flex-1"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
        />
        <button
          onClick={submit}
          disabled={submitting || !text.trim()}
          className="btn-primary py-2 px-3 self-end"
        >
          <SendIcon className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1.5">
        {compact ? "" : "Ctrl+Enter to submit"}
        {!session && " · Comments are moderated."}
      </p>
    </div>
  );
}

function CommentItem({ comment, postId, depth = 0 }: { comment: Comment; postId: string; depth?: number }) {
  const [showReply, setShowReply] = useState(false);
  const [replies, setReplies] = useState<Comment[]>(comment.replies ?? []);

  const name = comment.author?.name ?? comment.guestName ?? "Guest";

  return (
    <div className={depth > 0 ? "ml-10 mt-4" : "mt-6"}>
      <div className="flex gap-3">
        <CommentAvatar author={comment.author} guestName={comment.guestName} />
        <div className="flex-1 min-w-0">
          <div className="bg-gray-50 dark:bg-zinc-800/60 rounded-2xl px-4 py-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold text-gray-800 dark:text-zinc-200">{name}</span>
              <span className="text-xs text-gray-400 dark:text-zinc-500">
                {formatRelativeDate(comment.createdAt)}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {comment.content}
            </p>
          </div>

          {depth < 2 && (
            <button
              onClick={() => setShowReply(!showReply)}
              className="flex items-center gap-1.5 mt-1.5 px-2 py-1 text-xs text-gray-400 dark:text-zinc-500 hover:text-gray-600 dark:hover:text-zinc-300 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ReplyIcon className="w-3.5 h-3.5" />
              Reply
            </button>
          )}

          {showReply && (
            <CommentForm
              postId={postId}
              parentId={comment.id}
              compact
              onSuccess={(c) => {
                setReplies((r) => [...r, c]);
                setShowReply(false);
              }}
            />
          )}

          {replies.map((r) => (
            <CommentItem key={r.id} comment={r} postId={postId} depth={depth + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function CommentSection({ postId, postSlug }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/comments?postId=${postId}`)
      .then((r) => r.json())
      .then((d) => setComments(d.data ?? []))
      .finally(() => setLoading(false));
  }, [postId]);

  return (
    <div className="container-narrow mt-14 pt-10 border-t border-gray-100 dark:border-zinc-800">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-gray-900 dark:text-zinc-50 mb-6">
        <MessageCircleIcon className="w-5 h-5 text-sky-500" />
        {comments.length} Comments
      </h2>

      <CommentForm
        postId={postId}
        onSuccess={(c) => setComments((prev) => [c, ...prev])}
      />

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/4 rounded" />
                <div className="skeleton h-14 w-full rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-zinc-600">
          <p className="text-3xl mb-2">💬</p>
          <p>Be the first to comment!</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-50 dark:divide-zinc-800/50">
          {comments.map((c) => (
            <CommentItem key={c.id} comment={c} postId={postId} />
          ))}
        </div>
      )}
    </div>
  );
}
