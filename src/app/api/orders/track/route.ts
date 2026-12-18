import { NextResponse } from "next/server";
import { findOrderForTracking } from "@/lib/ops-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      orderId?: string;
      email?: string;
    };

    const orderId = (body.orderId || "").trim();
    const email = (body.email || "").trim();

    if (!orderId || !email) {
      return NextResponse.json(
        { error: "Both Order ID and billing email address are required." },
        { status: 400 }
      );
    }

    const order = await findOrderForTracking(orderId, email);
    if (!order) {
      return NextResponse.json(
        {
          error:
            "No matching Zinora order was found. Check your Order ID (e.g. ZNR-8041) and email.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      order: {
        id: order.id,
        createdAt: order.createdAt,
        customerName: order.customerName,
        city: order.city,
        country: order.country,
        currency: order.currency,
        items: order.items,
        subtotalNGN: order.subtotalNGN,
        discountNGN: order.discountNGN,
        promoCode: order.promoCode,
        shippingNGN: order.shippingNGN,
        totalNGN: order.totalNGN,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up order status." },
      { status: 500 }
    );
  }
}
