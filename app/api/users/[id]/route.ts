// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";

const patchSchema = z.object({
  role: z.enum(["READER","AUTHOR","EDITOR","ADMIN","SUPER_ADMIN"]).optional(),
  name: z.string().min(1).max(80).optional(),
  bio:  z.string().max(400).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  // Only super admins can change roles
  const isAdmin = ["SUPER_ADMIN"].includes(currentUser.role as string);
  const isSelf  = currentUser.id === params.id;

  if (!isAdmin && !isSelf) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const data = patchSchema.parse(await req.json());

    // Non-admins cannot change roles
    if (data.role && !isAdmin) {
      return NextResponse.json({ success: false, error: "Cannot change role" }, { status: 403 });
    }

    const updated = await db.user.update({
      where: { id: params.id },
      data,
      select: { id: true, name: true, email: true, role: true, image: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof z.ZodError) return NextResponse.json({ success: false, error: err.errors }, { status: 422 });
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await db.user.findUnique({
    where:   { id: params.id },
    select:  { id: true, name: true, email: true, image: true, bio: true, role: true, website: true, twitter: true, github: true, createdAt: true },
  });
  if (!user) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: user });
}
