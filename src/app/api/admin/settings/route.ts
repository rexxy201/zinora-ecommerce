import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isUsingDefaultPasscode, requireAdminApi } from "@/lib/admin-auth";
import { isEmailConfigured } from "@/lib/email";
import {
  getOpsData,
  StoreSettings,
  updateStoreSettings,
} from "@/lib/ops-store";
import { getPaystackMode } from "@/lib/paystack";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const data = await getOpsData();
  return NextResponse.json({
    settings: data.settings,
    integrations: {
      supabase: isSupabaseConfigured(),
      paystackMode: getPaystackMode(),
      email: isEmailConfigured(),
      customPasscode: !isUsingDefaultPasscode(),
    },
  });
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
      ...(body.business
        ? {
            business: {
              brandEmail:
                (body.business.brandEmail || "").trim() ||
                "hello@zinorafits.com",
              phoneDisplay:
                (body.business.phoneDisplay || "").trim() ||
                "+234 800 ZINORA",
              whatsappNumber: (body.business.whatsappNumber || "")
                .replace(/[^\d]/g, "")
                .trim(),
              studioAddress:
                (body.business.studioAddress || "").trim() ||
                "Victoria Island, Lagos, Nigeria",
              atelierHours:
                (body.business.atelierHours || "").trim() ||
                "Mon – Sat: 9AM – 6PM WAT",
              instagramUrl: (body.business.instagramUrl || "").trim(),
              tiktokUrl: (body.business.tiktokUrl || "").trim(),
              xUrl: (body.business.xUrl || "").trim(),
              facebookUrl: (body.business.facebookUrl || "").trim(),
            },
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
