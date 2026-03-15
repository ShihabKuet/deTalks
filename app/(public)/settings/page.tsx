// app/(public)/settings/page.tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";
import { db } from "@/lib/db/client";
import { UserSettingsForm } from "@/components/blog/UserSettingsForm";

export const metadata: Metadata = { title: "Account Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin?callbackUrl=/settings");

  const profile = await db.user.findUnique({
    where:  { id: user.id },
    select: { id: true, name: true, email: true, image: true, bio: true, website: true, twitter: true, github: true, locale: true },
  });
  if (!profile) redirect("/auth/signin");

  return (
    <div className="container-narrow py-12">
      <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-zinc-50 mb-8">
        Account Settings
      </h1>
      <UserSettingsForm user={profile} />
    </div>
  );
}
