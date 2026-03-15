// app/(public)/newsletter/unsubscribe/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { MailOffIcon, CheckCircle2Icon } from "lucide-react";

export default function UnsubscribePage() {
  const [email,  setEmail]  = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter/unsubscribe", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email }),
      });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm w-full">
        {status === "done" ? (
          <>
            <CheckCircle2Icon className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-50 mb-2">
              You've been unsubscribed
            </h1>
            <p className="text-gray-500 dark:text-zinc-400 mb-6">
              {email} has been removed from our newsletter list.
            </p>
            <Link href="/" className="btn-primary">Back to blog</Link>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-5">
              <MailOffIcon className="w-6 h-6 text-gray-400 dark:text-zinc-500" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-50 mb-2">
              Unsubscribe
            </h1>
            <p className="text-gray-500 dark:text-zinc-400 mb-6 text-sm">
              Enter the email address you subscribed with and we'll remove it immediately.
            </p>
            <form onSubmit={submit} className="space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="input-base text-center"
              />
              {status === "error" && (
                <p className="text-xs text-red-500">Something went wrong. Try again.</p>
              )}
              <button type="submit" disabled={status === "loading"} className="btn-secondary w-full justify-center">
                {status === "loading" ? "Removing…" : "Unsubscribe"}
              </button>
            </form>
            <Link href="/" className="text-xs text-gray-400 dark:text-zinc-500 mt-4 inline-block hover:text-gray-600 dark:hover:text-zinc-300">
              Actually, keep me subscribed →
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
