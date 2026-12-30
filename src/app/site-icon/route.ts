import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/ops-store";

export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
};

async function fallbackIcon(): Promise<NextResponse> {
  const fallbackPath = path.join(process.cwd(), "public", "icons", "icon-192.png");
  const buf = await fs.readFile(fallbackPath);
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET() {
  const settings = await getStoreSettings();
  const customUrl = (settings.business.faviconUrl || "").trim();

  if (!customUrl) {
    return fallbackIcon();
  }

  if (/^https?:\/\//i.test(customUrl)) {
    try {
      const res = await fetch(customUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return fallbackIcon();

      const rawCt = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      let contentType = rawCt;
      if (!contentType.startsWith("image/")) {
        const lowerPath = customUrl.split("?")[0].toLowerCase();
        if (lowerPath.endsWith(".ico")) {
          contentType = "image/x-icon";
        } else if (lowerPath.endsWith(".png")) {
          contentType = "image/png";
        } else if (lowerPath.endsWith(".webp")) {
          contentType = "image/webp";
        } else {
          return fallbackIcon();
        }
      }

      const data = await res.arrayBuffer();
      if (data.byteLength === 0) return fallbackIcon();

      return new NextResponse(data, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=60, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return fallbackIcon();
    }
  }

  if (customUrl.startsWith("/") && !customUrl.startsWith("//")) {
    try {
      const publicDir = path.join(process.cwd(), "public");
      const cleanRel = customUrl.split("?")[0].replace(/^\/+/, "");
      const resolved = path.resolve(publicDir, cleanRel);
      if (!resolved.startsWith(publicDir + path.sep)) {
        return fallbackIcon();
      }
      const ext = path.extname(resolved).toLowerCase();
      const contentType = MIME_BY_EXT[ext];
      if (!contentType) return fallbackIcon();

      const buf = await fs.readFile(resolved);
      return new NextResponse(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=60, must-revalidate",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      return fallbackIcon();
    }
  }

  return fallbackIcon();
}
