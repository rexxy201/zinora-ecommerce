import { after, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { CurrencyCode } from "@/lib/currency";
import { decrementCatalogStock, getStoreContent } from "@/lib/content-store";
import { sendOrderConfirmationEmails } from "@/lib/email";
import {
  createOrder,
  deleteOrder,
  getStoreSettings,
  OrderItem,
  validatePromoCode,
} from "@/lib/ops-store";
import {
  computePaystackCharge,
  initializePaystackTransaction,
  isPaystackConfigured,
} from "@/lib/paystack";
import {
  checkRateLimit,
  getClientIp,
  getTrustedSiteOrigin,
  isValidEmail,
} from "@/lib/security";

interface IncomingOrderItem {
  slug?: string;
  color?: string;
  size?: string;
  quantity?: number;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`orders:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a moment and retry." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await request.json()) as {
      customerName?: string;
      email?: string;
      phone?: string;
      city?: string;
      country?: string;
      address?: string;
      notes?: string;
      currency?: CurrencyCode;
      promoCode?: string;
      items?: IncomingOrderItem[];
    };

    const customerName = (body.customerName || "").trim().slice(0, 120);
    const email = (body.email || "").trim().toLowerCase();
    const phone = (body.phone || "").trim().slice(0, 40);
    const city = (body.city || "").trim().slice(0, 100);
    const country = (body.country || "NG").trim().toUpperCase().slice(0, 10);
    const address = (body.address || "").trim().slice(0, 300);
    const notes = (body.notes || "").trim().slice(0, 1000);

    if (!customerName || !email || !phone || !city || !address) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, phone/WhatsApp, city, and delivery address.",
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    if (body.items.length > 30) {
      return NextResponse.json(
        { error: "Too many distinct line items in a single order." },
        { status: 400 }
      );
    }

    const [content, settings] = await Promise.all([
      getStoreContent({ strict: true }),
      getStoreSettings({ strict: true }),
    ]);

    const normalizedItems: OrderItem[] = [];
    const requestedQtyBySlug = new Map<string, number>();

    for (const rawItem of body.items) {
      const slug = typeof rawItem?.slug === "string" ? rawItem.slug.trim() : "";
      const catalogProduct = content.products.find((p) => p.slug === slug);

      if (!catalogProduct) {
        return NextResponse.json(
          { error: "One or more items in your bag are no longer available." },
          { status: 400 }
        );
      }

      const qty = Math.max(
        1,
        Math.min(50, Math.round(Number(rawItem.quantity) || 1))
      );

      if (
        catalogProduct.inStock === false ||
        catalogProduct.stockCount === 0
      ) {
        return NextResponse.json(
          { error: `${catalogProduct.name} is currently sold out.` },
          { status: 400 }
        );
      }

      const nextRequested = (requestedQtyBySlug.get(catalogProduct.slug) || 0) + qty;
      if (
        typeof catalogProduct.stockCount === "number" &&
        nextRequested > catalogProduct.stockCount
      ) {
        return NextResponse.json(
          {
            error: `Only ${catalogProduct.stockCount} available for ${catalogProduct.name}.`,
          },
          { status: 400 }
        );
      }
      requestedQtyBySlug.set(catalogProduct.slug, nextRequested);

      normalizedItems.push({
        slug: catalogProduct.slug,
        name: catalogProduct.name,
        image: catalogProduct.image,
        color: (rawItem.color || catalogProduct.colors[0]?.name || "Default")
          .toString()
          .trim()
          .slice(0, 60),
        size: (rawItem.size || catalogProduct.sizes[0] || "M")
          .toString()
          .trim()
          .slice(0, 30),
        quantity: qty,
        priceNGN: catalogProduct.priceNGN,
      });
    }

    const subtotalNGN = normalizedItems.reduce(
      (sum, item) => sum + item.priceNGN * item.quantity,
      0
    );

    const promoMatch = body.promoCode
      ? await validatePromoCode(body.promoCode)
      : null;
    const discountNGN = promoMatch
      ? Math.round(subtotalNGN * (promoMatch.discountPercent / 100))
      : 0;

    const shippingNGN =
      subtotalNGN === 0 || subtotalNGN >= settings.freeShippingThresholdNGN
        ? 0
        : settings.flatShippingNGN;

    const totalNGN = Math.max(0, subtotalNGN - discountNGN + shippingNGN);
    const currency: CurrencyCode =
      body.currency === "USD" || body.currency === "GBP"
        ? body.currency
        : "NGN";

    const usePaystack = isPaystackConfigured() && totalNGN > 0;

    if (usePaystack) {
      const { payCurrency, minorAmount } = computePaystackCharge(
        totalNGN,
        currency,
        settings
      );

      const order = await createOrder({
        customerName,
        email,
        phone,
        city,
        country,
        address,
        notes: notes || undefined,
        currency,
        items: normalizedItems,
        subtotalNGN,
        discountNGN,
        promoCode: promoMatch?.code,
        shippingNGN,
        totalNGN,
        paymentStatus: "Pending Payment",
        paymentProvider: "Paystack",
        paymentCurrency: payCurrency,
        paymentAmountMinor: minorAmount,
      });

      const origin = getTrustedSiteOrigin(request);
      const callbackUrl = `${origin}/cart?reference=${encodeURIComponent(order.id)}`;

      try {
        const tx = await initializePaystackTransaction({
          email,
          amountNGN: totalNGN,
          reference: order.id,
          currency,
          rates: {
            ngnPerUSD: settings.ngnPerUSD,
            ngnPerGBP: settings.ngnPerGBP,
          },
          callbackUrl,
          metadata: {
            orderId: order.id,
            customerName,
            city,
            country,
          },
        });

        return NextResponse.json(
          {
            order: {
              id: order.id,
              customerName: order.customerName,
              totalNGN: order.totalNGN,
              currency: order.currency,
              paymentStatus: order.paymentStatus,
            },
            payment: {
              provider: "paystack",
              authorizationUrl: tx.authorizationUrl,
              reference: tx.reference,
            },
          },
          { status: 201 }
        );
      } catch (payErr) {
        console.error("Paystack initialization failed; rolling back order:", payErr);
        await deleteOrder(order.id).catch(() => {});
        return NextResponse.json(
          { error: "Unable to start secure Paystack checkout. Please retry." },
          { status: 502 }
        );
      }
    }

    const order = await createOrder({
      customerName,
      email,
      phone,
      city,
      country,
      address,
      notes: notes || undefined,
      currency,
      items: normalizedItems,
      subtotalNGN,
      discountNGN,
      promoCode: promoMatch?.code,
      shippingNGN,
      totalNGN,
      paymentStatus: totalNGN === 0 ? "Paid" : "Unpaid",
      paymentProvider: "Manual",
    });

    const stockUpdated = await decrementCatalogStock(normalizedItems);
    if (stockUpdated) {
      revalidatePath("/", "layout");
    }

    after(async () => {
      await sendOrderConfirmationEmails(order, settings.business, settings);
    });

    return NextResponse.json(
      {
        order: {
          id: order.id,
          customerName: order.customerName,
          email: order.email,
          totalNGN: order.totalNGN,
          currency: order.currency,
          paymentStatus: order.paymentStatus,
        },
        payment: null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to create order:", err);
    return NextResponse.json(
      { error: "Failed to record your order." },
      { status: 500 }
    );
  }
}
