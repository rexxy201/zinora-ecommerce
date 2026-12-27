import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { requireAdminApi } from "@/lib/admin-auth";
import { detectImageMime } from "@/lib/security";
import { isSupabaseConfigured, sbUploadImage } from "@/lib/supabase";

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

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageMime(buffer);
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Unsupported or invalid image file. Please upload a real JPG, PNG, WebP, or AVIF image.",
        },
        { status: 400 }
      );
    }

    const baseName =
      file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "zinora-upload";

    const fileName = `${Date.now()}-${baseName}${detected.ext}`;

    if (isSupabaseConfigured()) {
      const publicUrl = await sbUploadImage(fileName, buffer, detected.mime);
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
