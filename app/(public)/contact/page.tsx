// app/(public)/contact/page.tsx
"use client";

import { useState } from "react";
import { MailIcon, SendIcon, CheckCircle2Icon } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="container-narrow py-16">
      <div className="text-center mb-12">
        <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 flex items-center justify-center mx-auto mb-4">
          <MailIcon className="w-6 h-6 text-sky-600 dark:text-sky-400" />
        </div>
        <h1 className="font-display text-4xl font-bold text-gray-900 dark:text-zinc-50 mb-3">
          Get in touch
        </h1>
        <p className="text-gray-500 dark:text-zinc-400 max-w-sm mx-auto">
          Questions, collaboration, or just want to say hi? We'd love to hear from you.
        </p>
      </div>

      {status === "sent" ? (
        <div className="text-center py-16">
          <CheckCircle2Icon className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-zinc-50 mb-2">Message sent!</h2>
          <p className="text-gray-500 dark:text-zinc-400">We'll get back to you within 1–2 business days.</p>
        </div>
      ) : (
        <form onSubmit={send} className="card-base p-8 space-y-5 max-w-lg mx-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                required
                className="input-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                required
                className="input-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Subject</label>
            <input
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder="What's this about?"
              required
              className="input-base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Your message…"
              required
              rows={6}
              className="input-base resize-none"
            />
          </div>

          {status === "error" && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 px-4 py-3 rounded-xl">
              Something went wrong. Please try again or email us directly.
            </p>
          )}

          <button type="submit" disabled={status === "sending"} className="btn-primary w-full justify-center">
            <SendIcon className="w-4 h-4" />
            {status === "sending" ? "Sending…" : "Send Message"}
          </button>
        </form>
      )}
    </div>
  );
}
