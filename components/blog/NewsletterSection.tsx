// components/blog/NewsletterSection.tsx
"use client";

import { useState } from "react";
import { MailIcon, CheckCircle2Icon } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="bg-gradient-to-r from-sky-500 to-indigo-600 py-16">
      <div className="container-narrow text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 mb-5">
          <MailIcon className="w-6 h-6 text-white" />
        </div>

        <h2 className="font-display text-3xl font-bold text-white mb-3">
          Stay in the loop
        </h2>
        <p className="text-sky-100 text-lg mb-8 max-w-md mx-auto">
          Get new posts, tutorials, and stories delivered to your inbox. No spam, unsubscribe anytime.
        </p>

        {status === "success" ? (
          <div className="flex items-center justify-center gap-2 text-white text-lg font-medium">
            <CheckCircle2Icon className="w-6 h-6" />
            You're subscribed! Check your inbox.
          </div>
        ) : (
          <form onSubmit={subscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="flex-1 px-5 py-3 rounded-xl bg-white/20 border border-white/30 text-white placeholder-sky-200 focus:outline-none focus:bg-white/30 transition-colors"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="px-6 py-3 rounded-xl bg-white text-sky-600 font-semibold hover:bg-sky-50 transition-colors disabled:opacity-60 shrink-0"
            >
              {status === "loading" ? "Subscribing…" : "Subscribe"}
            </button>
          </form>
        )}

        {status === "error" && (
          <p className="text-red-200 text-sm mt-3">Something went wrong. Please try again.</p>
        )}

        <p className="text-sky-200/70 text-xs mt-4">
          বাংলা ও ইংরেজি উভয় ভাষায় পোস্ট পাবেন · Posts in both Bengali & English
        </p>
      </div>
    </section>
  );
}
