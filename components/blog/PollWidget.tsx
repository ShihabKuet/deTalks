// components/blog/PollWidget.tsx
"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { BarChart2Icon, CheckCircle2Icon, ClockIcon } from "lucide-react";

interface PollOption {
  id:      string;
  text:    string;
  votes:   number;
  percent: number;
}

interface PollData {
  id:       string;
  question: string;
  status:   "ACTIVE" | "CLOSED";
  endsAt:   string | null;
  total:    number;
  options:  PollOption[];
}

interface Props {
  pollId: string;
}

export function PollWidget({ pollId }: Props) {
  const [poll, setPoll] = useState<PollData | null>(null);
  const [voted, setVoted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    fetch(`/api/polls/${pollId}/vote`)
      .then((r) => r.json())
      .then((d) => { if (d.data) setPoll(d.data); })
      .finally(() => setLoading(false));

    // Check if already voted (localStorage)
    if (localStorage.getItem(`poll_voted_${pollId}`)) setVoted(true);
  }, [pollId]);

  const castVote = async () => {
    if (!selectedId || voted || voting) return;
    setVoting(true);
    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selectedId }),
      });
      const data = await res.json();
      if (data.success) {
        setPoll(data.data);
        setVoted(true);
        localStorage.setItem(`poll_voted_${pollId}`, "1");
      } else if (data.error === "Already voted") {
        setVoted(true);
      }
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="my-8 rounded-2xl border border-gray-100 dark:border-zinc-800 p-6 animate-pulse">
        <div className="skeleton h-5 w-3/4 rounded mb-4" />
        {[1,2,3].map((i) => <div key={i} className="skeleton h-10 rounded-xl mb-2" />)}
      </div>
    );
  }

  if (!poll) return null;

  const isClosed = poll.status === "CLOSED";
  const showResults = voted || isClosed;

  return (
    <div className="my-8 rounded-2xl border border-sky-100 dark:border-sky-900/40 bg-sky-50/50 dark:bg-sky-950/20 overflow-hidden not-prose">
      {/* Header */}
      <div className="flex items-start gap-3 px-6 pt-5 pb-4">
        <BarChart2Icon className="w-5 h-5 text-sky-500 mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-500 mb-1">Poll</p>
          <p className="font-semibold text-gray-900 dark:text-zinc-50 leading-snug">{poll.question}</p>
        </div>
        {isClosed && (
          <span className="shrink-0 text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400">
            Closed
          </span>
        )}
      </div>

      {/* Options */}
      <div className="px-6 pb-5 space-y-2.5">
        {poll.options.map((opt) => (
          <div key={opt.id} className="relative">
            {showResults ? (
              // Results bar
              <div
                className={cn(
                  "relative flex items-center gap-3 px-4 py-3 rounded-xl overflow-hidden transition-all",
                  "bg-white dark:bg-zinc-900 border",
                  selectedId === opt.id || (voted && opt.percent === Math.max(...poll.options.map((o) => o.percent)))
                    ? "border-sky-300 dark:border-sky-700"
                    : "border-gray-100 dark:border-zinc-800"
                )}
              >
                {/* Fill bar */}
                <div
                  className="absolute inset-0 bg-sky-100 dark:bg-sky-900/30 origin-left transition-all duration-700"
                  style={{ width: `${opt.percent}%` }}
                />
                <span className="relative z-10 flex-1 text-sm text-gray-800 dark:text-zinc-200">{opt.text}</span>
                <span className="relative z-10 text-sm font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  {opt.percent}%
                </span>
                {selectedId === opt.id && (
                  <CheckCircle2Icon className="relative z-10 w-4 h-4 text-sky-500 shrink-0" />
                )}
              </div>
            ) : (
              // Voting option
              <button
                type="button"
                onClick={() => setSelectedId(opt.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left text-sm transition-all",
                  selectedId === opt.id
                    ? "border-sky-400 dark:border-sky-600 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 shadow-sm"
                    : "border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-700 dark:text-zinc-300 hover:border-sky-300 dark:hover:border-sky-700"
                )}
              >
                <div className={cn(
                  "w-4 h-4 rounded-full border-2 shrink-0 transition-all flex items-center justify-center",
                  selectedId === opt.id
                    ? "border-sky-500 bg-sky-500"
                    : "border-gray-300 dark:border-zinc-600"
                )}>
                  {selectedId === opt.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                {opt.text}
              </button>
            )}
          </div>
        ))}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          {!showResults ? (
            <button
              onClick={castVote}
              disabled={!selectedId || voting}
              className="btn-primary py-2 text-sm disabled:opacity-50"
            >
              {voting ? "Voting…" : "Vote"}
            </button>
          ) : (
            <span className="text-xs text-gray-400 dark:text-zinc-500">
              {poll.total} {poll.total === 1 ? "vote" : "votes"}
            </span>
          )}

          {poll.endsAt && !isClosed && (
            <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-zinc-500">
              <ClockIcon className="w-3 h-3" />
              Ends {new Date(poll.endsAt).toLocaleDateString()}
            </span>
          )}

          {showResults && !voted && (
            <button
              onClick={() => setVoted(false)}
              className="text-xs text-sky-500 hover:underline"
            >
              Vote now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
