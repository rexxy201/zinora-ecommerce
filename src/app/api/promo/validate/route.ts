import { NextResponse } from "next/server";
import { validatePromoCode } from "@/lib/ops-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string };
    const rawCode = typeof body.code === "string" ? body.code : "";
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
