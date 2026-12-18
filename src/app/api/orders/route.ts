import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { CurrencyCode } from "@/lib/currency";
import { getStoreContent, saveStoreContent } from "@/lib/content-store";
import { sendOrderConfirmationEmails } from "@/lib/email";
import {
  createOrder,
  getOpsData,
  OrderItem,
  validatePromoCode,
} from "@/lib/ops-store";
import {
  initializePaystackTransaction,
  isPaystackConfigured,
} from "@/lib/paystack";

interface IncomingOrderItem {
  slug: string;
  name?: string;
  image?: string;
  color?: string;
  size?: string;
  quantity?: number;
  priceNGN?: number;
}

export async function POST(request: Request) {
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

    const customerName = (body.customerName || "").trim();
    const email = (body.email || "").trim();
    const phone = (body.phone || "").trim();
    const city = (body.city || "").trim();
    const country = (body.country || "NG").trim().toUpperCase();
    const address = (body.address || "").trim();

    if (!customerName || !email || !phone || !city || !address) {
      return NextResponse.json(
        {
          error:
            "Please complete your name, email, phone/WhatsApp, city, and delivery address.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    const [content, opsData] = await Promise.all([
      getStoreContent(),
      getOpsData(),
    ]);

    const normalizedItems: OrderItem[] = [];
    for (const rawItem of body.items) {
      const qty = Math.max(1, Math.min(50, Math.round(rawItem.quantity || 1)));
      const catalogProduct = content.products.find(
        (p) => p.slug === rawItem.slug
      );

      if (catalogProduct) {
        if (
          catalogProduct.inStock === false ||
          catalogProduct.stockCount === 0
        ) {
          return NextResponse.json(
            { error: `${catalogProduct.name} is currently sold out.` },
            { status: 400 }
          );
        }
        normalizedItems.push({
          slug: catalogProduct.slug,
          name: catalogProduct.name,
          image: catalogProduct.image,
          color: rawItem.color || catalogProduct.colors[0]?.name || "Default",
          size: rawItem.size || catalogProduct.sizes[0] || "M",
          quantity: qty,
          priceNGN: catalogProduct.priceNGN,
        });
      } else {
        normalizedItems.push({
          slug: rawItem.slug || "custom-piece",
          name: rawItem.name || "Zinora Creation",
          image: rawItem.image || "/images/atelier-craft.jpg",
          color: rawItem.color || "Signature",
          size: rawItem.size || "M",
          quantity: qty,
          priceNGN: Math.max(1000, Number(rawItem.priceNGN) || 0),
        });
      }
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
      subtotalNGN === 0 ||
      subtotalNGN >= opsData.settings.freeShippingThresholdNGN
        ? 0
        : opsData.settings.flatShippingNGN;

    const totalNGN = Math.max(0, subtotalNGN - discountNGN + shippingNGN);
    const currency: CurrencyCode =
      body.currency === "USD" || body.currency === "GBP"
        ? body.currency
        : "NGN";

    const usePaystack = isPaystackConfigured();

    const order = await createOrder({
      customerName,
      email,
      phone,
      city,
      country,
      address,
      notes: (body.notes || "").trim() || undefined,
      currency,
      items: normalizedItems,
      subtotalNGN,
      discountNGN,
      promoCode: promoMatch?.code,
      shippingNGN,
      totalNGN,
      paymentStatus: usePaystack ? "Pending Payment" : "Unpaid",
      paymentProvider: usePaystack ? "Paystack" : "Manual",
    });

    // Decrement stock counts on matching catalog products
    let stockUpdated = false;
    const updatedProducts = content.products.map((prod) => {
      const orderedQty = normalizedItems
        .filter((i) => i.slug === prod.slug)
        .reduce((s, i) => s + i.quantity, 0);
      if (orderedQty > 0 && typeof prod.stockCount === "number") {
        stockUpdated = true;
        const nextStock = Math.max(0, prod.stockCount - orderedQty);
        return {
          ...prod,
          stockCount: nextStock,
          inStock: nextStock > 0,
        };
      }
      return prod;
    });

    if (stockUpdated) {
      await saveStoreContent({ ...content, products: updatedProducts });
      revalidatePath("/", "layout");
    }

    if (usePaystack) {
      const origin =
        request.headers.get("origin") ||
        (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
          /\/+$/,
          ""
        );
      const callbackUrl = `${origin}/cart?reference=${encodeURIComponent(order.id)}`;
      const tx = await initializePaystackTransaction({
        email,
        amountNGN: totalNGN,
        reference: order.id,
        currency,
        rates: {
          ngnPerUSD: opsData.settings.ngnPerUSD,
          ngnPerGBP: opsData.settings.ngnPerGBP,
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
          order,
          payment: {
            provider: "paystack",
            authorizationUrl: tx.authorizationUrl,
            reference: tx.reference,
          },
        },
        { status: 201 }
      );
    }

    void sendOrderConfirmationEmails(order, opsData.settings.business);
    return NextResponse.json({ order, payment: null }, { status: 201 });
  } catch (err) {
    console.error("Failed to create order:", err);
    return NextResponse.json(
      { error: "Failed to record your order." },
      { status: 500 }
    );
  }
}
