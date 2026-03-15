// app/api/settings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

export async function GET() {
  const settings = await db.siteSettings.findMany({ orderBy: { key: "asc" } });
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return NextResponse.json({ success: true, data: map });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(user.role as Role);
  if (!isAdmin) return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });

  try {
    const body: Record<string, string> = await req.json();

    await Promise.all(
      Object.entries(body).map(([key, value]) =>
        db.siteSettings.upsert({
          where:  { key },
          create: { key, value },
          update: { value },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to save settings" }, { status: 500 });
  }
}
