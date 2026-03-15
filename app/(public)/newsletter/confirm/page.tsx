// app/(public)/newsletter/confirm/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db/client";
import { CheckCircle2Icon, XCircleIcon } from "lucide-react";

export const metadata: Metadata = { title: "Newsletter Confirmation" };

interface PageProps { searchParams: { token?: string } }

export default async function ConfirmPage({ searchParams }: PageProps) {
  const { token } = searchParams;

  if (!token) {
    return <ConfirmResult success={false} message="Invalid confirmation link." />;
  }

  const subscriber = await db.newsletter.findUnique({ where: { token } });

  if (!subscriber) {
    return <ConfirmResult success={false} message="This confirmation link is invalid or has already been used." />;
  }

  if (subscriber.confirmed) {
    return <ConfirmResult success={true} message="Your subscription is already confirmed!" />;
  }

  await db.newsletter.update({
    where: { token },
    data:  { confirmed: true, token: null },
  });

  return <ConfirmResult success={true} message={`Welcome aboard, ${subscriber.name ?? subscriber.email}! You're now subscribed.`} />;
}

function ConfirmResult({ success, message }: { success: boolean; message: string }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        {success ? (
          <CheckCircle2Icon className="w-14 h-14 text-emerald-500 mx-auto mb-5" />
        ) : (
          <XCircleIcon className="w-14 h-14 text-red-400 mx-auto mb-5" />
        )}
        <h1 className="text-xl font-semibold text-gray-900 dark:text-zinc-50 mb-2">
          {success ? "You're subscribed!" : "Oops!"}
        </h1>
        <p className="text-gray-500 dark:text-zinc-400 mb-6">{message}</p>
        <Link href="/" className="btn-primary">Go to homepage</Link>
      </div>
    </div>
  );
}
