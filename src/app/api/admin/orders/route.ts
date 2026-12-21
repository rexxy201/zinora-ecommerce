import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  deleteOrder,
  getOpsData,
  OrderStatus,
  PaymentStatus,
  updateOrderRecord,
} from "@/lib/ops-store";

const VALID_STATUSES: OrderStatus[] = [
  "Pending",
  "Tailoring",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const VALID_PAYMENT_STATUSES: PaymentStatus[] = [
  "Unpaid",
  "Pending Payment",
  "Paid",
  "Refunded",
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
      paymentStatus?: PaymentStatus;
      notes?: string;
    };

    if (!body.id) {
      return NextResponse.json(
        { error: "Order id is required." },
        { status: 400 }
      );
    }

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid fulfillment status." },
        { status: 400 }
      );
    }

    if (
      body.paymentStatus &&
      !VALID_PAYMENT_STATUSES.includes(body.paymentStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid payment status." },
        { status: 400 }
      );
    }

    if (!body.status && !body.paymentStatus && typeof body.notes !== "string") {
      return NextResponse.json(
        { error: "At least one update field is required." },
        { status: 400 }
      );
    }

    const updated = await updateOrderRecord(body.id, {
      status: body.status,
      paymentStatus: body.paymentStatus,
      notes: body.notes,
    });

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
