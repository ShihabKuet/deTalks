// components/admin/SettingsForm.tsx
"use client";

import { useState } from "react";
import { SaveIcon, CheckCircle2Icon } from "lucide-react";

interface Props {
  settings: Record<string, string>;
}

const SETTING_GROUPS = [
  {
    title: "General",
    fields: [
      { key: "site_title",       label: "Site Title",       type: "text",     placeholder: "My Blog" },
      { key: "site_description", label: "Site Description", type: "textarea", placeholder: "A blog about…" },
      { key: "posts_per_page",   label: "Posts Per Page",   type: "number",   placeholder: "12" },
    ],
  },
  {
    title: "Comments",
    fields: [
      { key: "comments_moderation",   label: "Moderate comments before publishing", type: "checkbox" },
      { key: "allow_guest_comments",  label: "Allow guest (non-logged-in) comments",type: "checkbox" },
    ],
  },
  {
    title: "SEO",
    fields: [
      { key: "seo_title_suffix",    label: "Title Suffix",       type: "text",    placeholder: " — My Blog" },
      { key: "google_analytics_id", label: "Google Analytics ID",type: "text",    placeholder: "G-XXXXXXXXXX" },
      { key: "google_site_verify",  label: "Google Verification",type: "text",    placeholder: "xxxxxxxxx" },
    ],
  },
];

export function SettingsForm({ settings }: Props) {
  const [values, setValues] = useState<Record<string, string>>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const update = (key: string, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
  };

  return (
    <form onSubmit={save} className="space-y-8">
      {SETTING_GROUPS.map((group) => (
        <div key={group.title} className="card-base p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-zinc-300 uppercase tracking-wider">
            {group.title}
          </h2>

          {group.fields.map((field) => (
            <div key={field.key}>
              {field.type === "checkbox" ? (
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-sm text-gray-700 dark:text-zinc-300">{field.label}</span>
                  <input
                    type="checkbox"
                    checked={values[field.key] === "true"}
                    onChange={(e) => update(field.key, e.target.checked ? "true" : "false")}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                </label>
              ) : field.type === "textarea" ? (
                <div>
                  <label className="block text-sm text-gray-600 dark:text-zinc-400 mb-1.5">{field.label}</label>
                  <textarea
                    value={values[field.key] ?? ""}
                    onChange={(e) => update(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    rows={3}
                    className="input-base resize-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm text-gray-600 dark:text-zinc-400 mb-1.5">{field.label}</label>
                  <input
                    type={field.type}
                    value={values[field.key] ?? ""}
                    onChange={(e) => update(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="input-base"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      ))}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          <SaveIcon className="w-4 h-4" />
          {saving ? "Saving…" : "Save Settings"}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-emerald-500 animate-fade-in">
            <CheckCircle2Icon className="w-4 h-4" />
            Saved successfully
          </span>
        )}
      </div>
    </form>
  );
}
