import { NextResponse } from "next/server";
import { validatePromoCode } from "@/lib/ops-store";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`promo:${ip}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { valid: false, error: "Too many promo code attempts. Please wait." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await request.json()) as { code?: string };
    const rawCode =
      typeof body.code === "string" ? body.code.trim().slice(0, 40) : "";
    const match = await validatePromoCode(rawCode);

    if (!match) {
      return NextResponse.json(
        {
          valid: false,
          error: "Promo code not recognized or currently inactive.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: match.code,
      discountPercent: match.discountPercent,
      description: match.description,
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Invalid promo request." },
      { status: 400 }
    );
  }
}
