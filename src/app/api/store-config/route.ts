import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/ops-store";
import { getPaystackCurrencyMode, isPaystackConfigured } from "@/lib/paystack";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getStoreSettings();
  return NextResponse.json({
    freeShippingThresholdNGN: settings.freeShippingThresholdNGN,
    flatShippingNGN: settings.flatShippingNGN,
    ngnPerUSD: settings.ngnPerUSD,
    ngnPerGBP: settings.ngnPerGBP,
    business: settings.business,
    paystackEnabled: isPaystackConfigured(),
    paystackCurrencyMode: getPaystackCurrencyMode(),
  });
}
