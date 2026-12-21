import { NextResponse } from "next/server";
import { sendOrderConfirmationEmails } from "@/lib/email";
import { getOpsData, markOrderPaid } from "@/lib/ops-store";
import {
  isPaystackConfigured,
  verifyPaystackTransaction,
} from "@/lib/paystack";

export async function GET(request: Request) {
  try {
    if (!isPaystackConfigured()) {
      return NextResponse.json(
        { verified: false, error: "Paystack is not configured." },
        { status: 503 }
      );
    }

    const url = new URL(request.url);
    const reference = (url.searchParams.get("reference") || "").trim();
    if (!reference) {
      return NextResponse.json(
        { verified: false, error: "Missing payment reference." },
        { status: 400 }
      );
    }

    const tx = await verifyPaystackTransaction(reference);
    if (!tx.verified) {
      return NextResponse.json(
        {
          verified: false,
          status: tx.status,
          error: "Payment was not completed.",
        },
        { status: 402 }
      );
    }

    const [{ order, newlyPaid }, ops] = await Promise.all([
      markOrderPaid(reference, "Paystack"),
      getOpsData(),
    ]);

    if (!order) {
      return NextResponse.json(
        { verified: false, error: "Order matching reference not found." },
        { status: 404 }
      );
    }

    if (newlyPaid) {
      void sendOrderConfirmationEmails(order, ops.settings.business);
    }

    return NextResponse.json({ verified: true, order });
  } catch (err) {
    console.error("Paystack verify error:", err);
    return NextResponse.json(
      { verified: false, error: "Verification failed." },
      { status: 500 }
    );
  }
}
