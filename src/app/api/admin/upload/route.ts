import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { requireAdminApi } from "@/lib/admin-auth";
import { detectImageMime } from "@/lib/security";
import { isSupabaseConfigured, sbUploadImage } from "@/lib/supabase";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB (fits within Vercel serverless body limits)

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
        { error: "Image is too large. Maximum file size is 4 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageMime(buffer);
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Unsupported or invalid image file. Please upload a real JPG, PNG, WebP, AVIF, or ICO image.",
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

    if (process.env.VERCEL === "1") {
      return NextResponse.json(
        {
          error:
            "Vercel requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Project Settings -> Environment Variables for image uploads.",
        },
        { status: 503 }
      );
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
