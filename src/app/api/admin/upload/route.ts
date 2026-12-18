import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { requireAdminApi } from "@/lib/admin-auth";
import { isSupabaseConfigured, sbUploadImage } from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Please upload JPG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Maximum file size is 10 MB." },
        { status: 400 }
      );
    }

    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "zinora-upload";

    const fileName = `${Date.now()}-${baseName}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (isSupabaseConfigured()) {
      const publicUrl = await sbUploadImage(fileName, buffer, file.type);
      return NextResponse.json({
        url: publicUrl,
        fileName,
        storage: "supabase",
      });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({
      url: `/uploads/${fileName}`,
      fileName,
      storage: "local",
    });
  } catch (err) {
    console.error("Upload failed:", err);
    return NextResponse.json(
      { error: "Failed to save uploaded image." },
      { status: 500 }
    );
  }
}
