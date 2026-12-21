import { NextResponse } from "next/server";
import { sendOrderConfirmationEmails } from "@/lib/email";
import { getOpsData, markOrderPaid } from "@/lib/ops-store";
import {
  isPaystackConfigured,
  verifyPaystackWebhookSignature,
} from "@/lib/paystack";

export async function POST(request: Request) {
  if (!isPaystackConfigured()) {
    return NextResponse.json(
      { error: "Paystack webhook unavailable when gateway is unconfigured." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: { reference?: string };
    };

    if (event.event === "charge.success" && event.data?.reference) {
      const [{ order, newlyPaid }, ops] = await Promise.all([
        markOrderPaid(event.data.reference, "Paystack"),
        getOpsData(),
      ]);

      if (order && newlyPaid) {
        void sendOrderConfirmationEmails(order, ops.settings.business);
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Malformed payload" }, { status: 400 });
  }
}
