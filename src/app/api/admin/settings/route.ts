import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getOpsData,
  StoreSettings,
  updateStoreSettings,
} from "@/lib/ops-store";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const data = await getOpsData();
  return NextResponse.json({ settings: data.settings });
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const body = (await request.json()) as Partial<StoreSettings>;
    const updated = await updateStoreSettings({
      ...(typeof body.freeShippingThresholdNGN === "number" &&
      body.freeShippingThresholdNGN >= 0
        ? { freeShippingThresholdNGN: body.freeShippingThresholdNGN }
        : {}),
      ...(typeof body.flatShippingNGN === "number" && body.flatShippingNGN >= 0
        ? { flatShippingNGN: body.flatShippingNGN }
        : {}),
      ...(typeof body.ngnPerUSD === "number" && body.ngnPerUSD > 0
        ? { ngnPerUSD: body.ngnPerUSD }
        : {}),
      ...(typeof body.ngnPerGBP === "number" && body.ngnPerGBP > 0
        ? { ngnPerGBP: body.ngnPerGBP }
        : {}),
      ...(Array.isArray(body.promoCodes)
        ? {
            promoCodes: body.promoCodes
              .filter((p) => p && typeof p.code === "string" && p.code.trim())
              .map((p) => ({
                code: p.code.trim().toUpperCase(),
                discountPercent: Math.min(
                  90,
                  Math.max(1, Number(p.discountPercent) || 10)
                ),
                active: Boolean(p.active),
                description: (p.description || "").trim(),
              })),
          }
        : {}),
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to save store settings." },
      { status: 500 }
    );
  }
}
