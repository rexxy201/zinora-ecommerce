import { after, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { decrementCatalogStock } from "@/lib/content-store";
import { sendOrderConfirmationEmails } from "@/lib/email";
import { getStoreSettings, markOrderPaid } from "@/lib/ops-store";
import {
  isPaystackConfigured,
  verifyPaystackTransaction,
} from "@/lib/paystack";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`paystack-verify:${ip}`, 30, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { verified: false, error: "Too many verification attempts. Please wait." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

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

    const [{ order, newlyPaid, mismatch }, settings] = await Promise.all([
      markOrderPaid(reference, "Paystack", {
        amountMinor: tx.amount,
        currency: tx.currency,
      }),
      getStoreSettings(),
    ]);

    if (!order) {
      return NextResponse.json(
        { verified: false, error: "Order matching reference not found." },
        { status: 404 }
      );
    }

    if (mismatch) {
      return NextResponse.json(
        {
          verified: false,
          error: "Payment amount or currency did not match order total.",
        },
        { status: 402 }
      );
    }

    if (newlyPaid) {
      const stockUpdated = await decrementCatalogStock(order.items);
      if (stockUpdated) {
        revalidatePath("/", "layout");
      }
      after(async () => {
        await sendOrderConfirmationEmails(order, settings.business, settings);
      });
    }

    // Return redacted summary only (no customer email/phone/address/notes PII)
    return NextResponse.json({
      verified: true,
      order: {
        id: order.id,
        customerName: order.customerName,
        totalNGN: order.totalNGN,
        currency: order.currency,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (err) {
    console.error("Paystack verify error:", err);
    return NextResponse.json(
      { verified: false, error: "Verification failed." },
      { status: 500 }
    );
  }
}
