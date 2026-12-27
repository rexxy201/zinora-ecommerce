import { after, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { decrementCatalogStock } from "@/lib/content-store";
import { sendOrderConfirmationEmails } from "@/lib/email";
import { getStoreSettings, markOrderPaid } from "@/lib/ops-store";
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
      data?: { reference?: string; amount?: number; currency?: string };
    };

    if (event.event === "charge.success" && event.data?.reference) {
      const [{ order, newlyPaid, mismatch }, settings] = await Promise.all([
        markOrderPaid(event.data.reference, "Paystack", {
          amountMinor:
            typeof event.data.amount === "number"
              ? event.data.amount
              : undefined,
          currency:
            typeof event.data.currency === "string"
              ? event.data.currency
              : undefined,
        }),
        getStoreSettings(),
      ]);

      if (mismatch) {
        console.warn(
          `Paystack webhook amount/currency mismatch for reference ${event.data.reference}`
        );
      } else if (order && newlyPaid) {
        const stockUpdated = await decrementCatalogStock(order.items);
        if (stockUpdated) {
          revalidatePath("/", "layout");
        }
        after(async () => {
          await sendOrderConfirmationEmails(order, settings.business, settings);
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Malformed payload" }, { status: 400 });
  }
}
