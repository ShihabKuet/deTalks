// components/blog/UserSettingsForm.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SaveIcon, CheckCircle2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  user: {
    id: string;
    name:    string | null;
    email:   string;
    image:   string | null;
    bio:     string | null;
    website: string | null;
    twitter: string | null;
    github:  string | null;
    locale:  string;
  };
}

export function UserSettingsForm({ user }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState("");

  const [form, setForm] = useState({
    name:    user.name    ?? "",
    bio:     user.bio     ?? "",
    website: user.website ?? "",
    twitter: user.twitter ?? "",
    github:  user.github  ?? "",
    locale:  user.locale  ?? "en",
  });

  const update = (key: string, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Save failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      router.refresh();
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { key: "name",    label: "Display Name",    type: "text",     placeholder: "Your name" },
    { key: "website", label: "Website",         type: "url",      placeholder: "https://yoursite.com" },
    { key: "twitter", label: "Twitter / X",     type: "text",     placeholder: "username (no @)" },
    { key: "github",  label: "GitHub",          type: "text",     placeholder: "username" },
  ] as const;

  return (
    <form onSubmit={save} className="space-y-8">
      {/* Avatar + email row */}
      <div className="card-base p-6 flex items-center gap-5">
        {user.image ? (
          <Image src={user.image} alt="" width={72} height={72} className="rounded-full shrink-0" />
        ) : (
          <div className="w-18 h-18 rounded-full bg-sky-100 dark:bg-sky-900 flex items-center justify-center text-sky-600 text-2xl font-bold shrink-0">
            {form.name[0]?.toUpperCase() ?? "U"}
          </div>
        )}
        <div>
          <p className="font-semibold text-gray-900 dark:text-zinc-50">{user.email}</p>
          <p className="text-sm text-gray-400 dark:text-zinc-500 mt-0.5">
            Avatar is managed through your OAuth provider (Google / GitHub).
          </p>
        </div>
      </div>

      {/* Profile fields */}
      <div className="card-base p-6 space-y-5">
        <h2 className="text-sm font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
          Profile
        </h2>

        {fields.map(({ key, label, type, placeholder }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">
              {label}
            </label>
            <input
              type={type}
              value={form[key]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              className="input-base"
            />
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">
            Bio
          </label>
          <textarea
            value={form.bio}
            onChange={(e) => update("bio", e.target.value)}
            placeholder="Tell readers a little about yourself…"
            rows={4}
            maxLength={400}
            className="input-base resize-none"
          />
          <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1 text-right">
            {form.bio.length}/400
          </p>
        </div>
      </div>

      {/* Language preference */}
      <div className="card-base p-6 space-y-4">
        <h2 className="text-sm font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
          Preferences
        </h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-1.5">
            Preferred language
          </label>
          <div className="flex gap-3">
            {[
              { value: "en", label: "🇬🇧 English" },
              { value: "bn", label: "🇧🇩 বাংলা" },
            ].map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => update("locale", value)}
                className={cn(
                  "flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all",
                  form.locale === value
                    ? "border-sky-400 dark:border-sky-600 bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300"
                    : "border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-zinc-400 hover:border-gray-300 dark:hover:border-zinc-600"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 px-4 py-3 rounded-xl">{error}</p>
      )}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          <SaveIcon className="w-4 h-4" />
          {saving ? "Saving…" : "Save Changes"}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-emerald-500 animate-fade-in">
            <CheckCircle2Icon className="w-4 h-4" />
            Saved!
          </span>
        )}
      </div>
    </form>
  );
}
