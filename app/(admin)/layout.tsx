// app/(admin)/layout.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/helpers";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { canWrite } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) redirect("/auth/signin?callbackUrl=/admin/dashboard");
  if (!canWrite(user.role as Role)) redirect("/");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex">
      {/* Sidebar */}
      <AdminSidebar user={user as any} />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader user={user as any} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
