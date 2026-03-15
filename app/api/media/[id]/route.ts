// app/api/media/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { db } from "@/lib/db/client";
import { getCurrentUser } from "@/lib/auth/helpers";
import type { Role } from "@/types/user";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const media = await db.media.findUnique({ where: { id: params.id } });
  if (!media) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });

  const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(user.role as Role);
  if (!isAdmin && media.uploadedBy !== user.id) {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }

  // Delete from Cloudinary
  try {
    await cloudinary.uploader.destroy(media.publicId);
  } catch (err) {
    console.error("Cloudinary delete error:", err);
    // Continue with DB deletion even if Cloudinary fails
  }

  await db.media.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
