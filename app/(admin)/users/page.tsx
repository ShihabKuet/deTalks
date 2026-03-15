// app/(admin)/users/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db/client";
import { UsersTable } from "@/components/admin/UsersTable";
import { Pagination } from "@/components/ui/Pagination";

export const metadata: Metadata = { title: "Users" };

interface PageProps {
  searchParams: { page?: string; role?: string };
}

export default async function UsersPage({ searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const limit = 20;
  const role = searchParams.role as any;

  const where = role ? { role } : {};

  const [users, total] = await Promise.all([
    db.user.findMany({
      where,
      include: { _count: { select: { posts: true, comments: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.user.count({ where }),
  ]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-zinc-50">Users</h1>
        <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">{total} registered users</p>
      </div>

      {/* Role filter */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
        {["", "SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR", "READER"].map((r) => (
          <a
            key={r}
            href={r ? `/admin/users?role=${r}` : "/admin/users"}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
              (role ?? "") === r
                ? "bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-400"
                : "bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700"
            }`}
          >
            {r || "All"}
          </a>
        ))}
      </div>

      <UsersTable users={users as any} />
      <Pagination page={page} totalPages={Math.ceil(total / limit)} basePath="/admin/users" />
    </div>
  );
}
