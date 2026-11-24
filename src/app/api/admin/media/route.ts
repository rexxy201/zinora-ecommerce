import { NextResponse } from "next/server";
import { getMediaAssets } from "@/lib/content-store";

export async function GET() {
  const assets = await getMediaAssets();
  return NextResponse.json({ assets });
}
