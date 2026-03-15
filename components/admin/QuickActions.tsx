// components/admin/QuickActions.tsx
import Link from "next/link";
import { PlusIcon, ImageIcon, UsersIcon } from "lucide-react";

export function QuickActions() {
  return (
    <div className="flex items-center gap-2">
      <Link href="/admin/posts/new" className="btn-primary py-2 text-sm">
        <PlusIcon className="w-4 h-4" />
        New Post
      </Link>
      <Link href="/admin/media" className="btn-secondary py-2 text-sm">
        <ImageIcon className="w-4 h-4" />
        Media
      </Link>
    </div>
  );
}
