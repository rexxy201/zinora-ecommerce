import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { clearDemoOpsData } from "@/lib/ops-store";

export async function POST() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const cleared = await clearDemoOpsData();
    return NextResponse.json({ ok: true, ops: cleared });
  } catch {
    return NextResponse.json(
      { error: "Failed to clear orders and inquiries." },
      { status: 500 }
    );
  }
}
