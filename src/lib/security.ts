// Shared server-side security, validation, and sanitization helpers

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();
let lastPruneMs = 0;

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "local";
}

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  if (now - lastPruneMs > 60_000 || rateBuckets.size > 5000) {
    lastPruneMs = now;
    for (const [key, bucket] of rateBuckets.entries()) {
      const fresh = bucket.timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const entry = rateBuckets.get(bucketKey) || { timestamps: [] };
  const recent = entry.timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    entry.timestamps = recent;
    rateBuckets.set(bucketKey, entry);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  entry.timestamps = recent;
  rateBuckets.set(bucketKey, entry);
  return { allowed: true, retryAfterSec: 0 };
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeHttpUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function sanitizeHref(raw: string, fallback = "/shop"): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("#")) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  const httpUrl = sanitizeHttpUrl(trimmed);
  return httpUrl || fallback;
}

export function sanitizeAssetUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    if (
      trimmed.includes("..") ||
      /[\s"'<>]/.test(trimmed)
    ) {
      return "";
    }
    return trimmed.slice(0, 500);
  }
  return sanitizeHttpUrl(trimmed);
}

export function detectImageMime(
  buf: Buffer
): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;

  // ICO: 00 00 01 00
  if (
    buf[0] === 0x00 &&
    buf[1] === 0x00 &&
    buf[2] === 0x01 &&
    buf[3] === 0x00
  ) {
    return { mime: "image/x-icon", ext: ".ico" };
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: "image/png", ext: ".png" };
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: ".webp" };
  }

  // AVIF: ....ftyp(avif|avis|mif1)
  const ftyp = buf.subarray(4, 8).toString("ascii");
  const brand = buf.subarray(8, 12).toString("ascii");
  if (
    ftyp === "ftyp" &&
    (brand === "avif" || brand === "avis" || brand === "mif1")
  ) {
    return { mime: "image/avif", ext: ".avif" };
  }

  return null;
}

export function getTrustedSiteOrigin(request: Request): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (configured) {
    const validated = sanitizeHttpUrl(configured);
    if (validated) {
      return new URL(validated).origin;
    }
  }
  const vercelUrl = (process.env.VERCEL_URL || "").trim();
  if (vercelUrl) {
    const normalized = `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
    const validated = sanitizeHttpUrl(normalized);
    if (validated) {
      return new URL(validated).origin;
    }
  }
  return new URL(request.url).origin;
}
