// app/(admin)/settings/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await db.siteSettings.findMany({ orderBy: { key: "asc" } });
  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">Configure your blog settings</p>
      </div>
      <SettingsForm settings={settingsMap} />
    </div>
  );
}
