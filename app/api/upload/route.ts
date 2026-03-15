// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getCurrentUser } from "@/lib/auth/helpers";
import { canWrite } from "@/lib/auth/helpers";
import { db } from "@/lib/db/client";
import type { Role } from "@/types/user";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !canWrite(user.role as Role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) ?? "blog";

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    // Size limit: 10MB
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: "File too large (max 10MB)" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(base64, {
      folder: `blogsite/${folder}`,
      resource_type: "auto",
      quality: "auto",
      fetch_format: "auto",
    });

    // Save to DB
    const media = await db.media.create({
      data: {
        filename: file.name,
        url: result.secure_url,
        publicId: result.public_id,
        type: file.type.startsWith("image/") ? "IMAGE" : "DOCUMENT",
        mimeType: file.type,
        size: file.size,
        width: result.width,
        height: result.height,
        uploadedBy: user.id,
      },
    });

    return NextResponse.json({ success: true, data: media });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ success: false, error: "Upload failed" }, { status: 500 });
  }
}
