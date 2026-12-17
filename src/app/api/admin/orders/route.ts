import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  deleteOrder,
  getOpsData,
  OrderStatus,
  updateOrderStatus,
} from "@/lib/ops-store";

const VALID_STATUSES: OrderStatus[] = [
  "Pending",
  "Tailoring",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const data = await getOpsData();
  return NextResponse.json({ orders: data.orders });
}

export async function PATCH(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: OrderStatus;
      notes?: string;
    };
    if (!body.id || !body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Valid order id and status are required." },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatus(body.id, body.status, body.notes);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const url = new URL(request.url);
    let id = url.searchParams.get("id") || "";
    if (!id) {
      const body = (await request.json().catch(() => ({}))) as { id?: string };
      id = body.id || "";
    }
    if (!id) {
      return NextResponse.json(
        { error: "Order id is required." },
        { status: 400 }
      );
    }
    const ok = await deleteOrder(id);
    if (!ok) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete order." },
      { status: 500 }
    );
  }
}
