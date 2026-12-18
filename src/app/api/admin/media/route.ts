import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getMediaAssets } from "@/lib/content-store";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const assets = await getMediaAssets();
  return NextResponse.json({ assets });
}
