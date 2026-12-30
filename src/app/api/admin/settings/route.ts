import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  isUsingDefaultPasscode,
  isUsingDefaultSessionSecret,
  requireAdminApi,
} from "@/lib/admin-auth";
import { isEmailConfigured } from "@/lib/email";
import {
  getOpsData,
  StoreSettings,
  updateStoreSettings,
} from "@/lib/ops-store";
import { getPaystackMode } from "@/lib/paystack";
import {
  isValidEmail,
  sanitizeAssetUrl,
  sanitizeHttpUrl,
} from "@/lib/security";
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
      customSessionSecret: !isUsingDefaultSessionSecret(),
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
                description: (p.description || "").trim().slice(0, 180),
              })),
          }
        : {}),
      ...(body.business
        ? {
            business: {
              brandEmail: isValidEmail(body.business.brandEmail || "")
                ? body.business.brandEmail.trim()
                : "hello@zinorafits.com",
              phoneDisplay:
                (body.business.phoneDisplay || "").trim().slice(0, 40) ||
                "+234 800 946 672",
              whatsappNumber: (body.business.whatsappNumber || "")
                .replace(/[^\d]/g, "")
                .trim()
                .slice(0, 20),
              studioAddress:
                (body.business.studioAddress || "").trim().slice(0, 180) ||
                "Victoria Island, Lagos, Nigeria",
              atelierHours:
                (body.business.atelierHours || "").trim().slice(0, 100) ||
                "Mon – Sat: 9AM – 6PM WAT",
              instagramUrl: sanitizeHttpUrl(body.business.instagramUrl || ""),
              tiktokUrl: sanitizeHttpUrl(body.business.tiktokUrl || ""),
              xUrl: sanitizeHttpUrl(body.business.xUrl || ""),
              facebookUrl: sanitizeHttpUrl(body.business.facebookUrl || ""),
              lightLogoUrl: sanitizeAssetUrl(body.business.lightLogoUrl || ""),
              darkLogoUrl: sanitizeAssetUrl(body.business.darkLogoUrl || ""),
              faviconUrl: sanitizeAssetUrl(body.business.faviconUrl || ""),
            },
          }
        : {}),
    });

    revalidatePath("/", "layout");
    revalidatePath("/site-icon");
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to save store settings." },
      { status: 500 }
    );
  }
}
