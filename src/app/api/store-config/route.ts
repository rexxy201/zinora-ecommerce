import { NextResponse } from "next/server";
import { getOpsData } from "@/lib/ops-store";
import { isPaystackConfigured } from "@/lib/paystack";

export const dynamic = "force-dynamic";

export async function GET() {
  const { settings } = await getOpsData();
  return NextResponse.json({
    freeShippingThresholdNGN: settings.freeShippingThresholdNGN,
    flatShippingNGN: settings.flatShippingNGN,
    ngnPerUSD: settings.ngnPerUSD,
    ngnPerGBP: settings.ngnPerGBP,
    business: settings.business,
    paystackEnabled: isPaystackConfigured(),
  });
}
