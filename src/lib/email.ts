import { formatPrice, type ExchangeRates } from "./currency";
import type { BusinessProfile, ContactInquiry, OrderRecord } from "./ops-store";
import { escapeHtml } from "./security";

export function isEmailConfigured(): boolean {
  return (process.env.RESEND_API_KEY || "").trim().length > 0;
}

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://zinorafits.com")
    .trim()
    .replace(/\/+$/, "");
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey || !params.to) return;

  const from =
    (process.env.RESEND_FROM_EMAIL || "").trim() ||
    "Zinora Fits <orders@zinorafits.com>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error(`Resend email failed (${res.status}): ${errBody}`);
    }
  } catch (err) {
    console.error("Failed to send Resend email:", err);
  }
}

export async function sendOrderConfirmationEmails(
  order: OrderRecord,
  business: BusinessProfile,
  rates?: ExchangeRates
): Promise<void> {
  if (!isEmailConfigured()) return;

  const fmt = (amountNGN: number) => formatPrice(amountNGN, order.currency, rates);
  const trackUrl = `${getSiteUrl()}/track?order=${encodeURIComponent(order.id)}`;
  const adminEmail =
    (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim() || business.brandEmail;

  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;">${escapeHtml(i.name)} (${escapeHtml(i.color)} &middot; ${escapeHtml(i.size)}) &times; ${i.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;text-align:right;font-weight:600;">${escapeHtml(fmt(i.priceNGN * i.quantity))}</td>
        </tr>`
    )
    .join("");

  const discountRow =
    order.discountNGN > 0
      ? `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;color:#1b6b46;">Promo (${escapeHtml(order.promoCode || "DISCOUNT")})</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;text-align:right;color:#1b6b46;">&minus;${escapeHtml(fmt(order.discountNGN))}</td>
        </tr>`
      : "";

  const shippingText =
    order.shippingNGN === 0 ? "Free" : escapeHtml(fmt(order.shippingNGN));

  const clientHtml = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;border:1px solid #e5e1ec;padding:28px;color:#111111;background:#ffffff;">
      <div style="height:2px;width:48px;background:#6d28d9;margin-bottom:14px;"></div>
      <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#6d28d9;font-family:sans-serif;font-weight:600;">Zinora Fits &bull; Order ${escapeHtml(order.id)}</div>
      <h1 style="font-size:26px;font-weight:400;margin:8px 0 14px;">Thank you for your order, ${escapeHtml(order.customerName)}</h1>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#6c6775;">
        We have received your order for bespoke finishing in our Lagos atelier. Current status: <strong>${escapeHtml(order.status)}</strong> (${escapeHtml(order.paymentStatus)}).
      </p>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;margin:20px 0;">
        ${itemsHtml}
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;color:#6c6775;">Subtotal</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;text-align:right;">${escapeHtml(fmt(order.subtotalNGN))}</td>
        </tr>
        ${discountRow}
        <tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;color:#6c6775;">Express Delivery</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;text-align:right;">${shippingText}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;font-weight:700;">Total</td>
          <td style="padding:12px 0;text-align:right;font-weight:700;color:#6d28d9;">${escapeHtml(fmt(order.totalNGN))}</td>
        </tr>
      </table>
      <a href="${escapeHtml(trackUrl)}" style="display:inline-block;padding:12px 24px;background:#6d28d9;color:#ffffff;text-decoration:none;font-family:sans-serif;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;font-weight:600;">
        Track Your Order
      </a>
      <p style="font-family:sans-serif;font-size:12px;color:#6c6775;margin-top:24px;border-top:1px solid #e5e1ec;padding-top:14px;">
        ${escapeHtml(business.studioAddress)} &bull; ${escapeHtml(business.phoneDisplay)}
      </p>
    </div>
  `;

  await Promise.all([
    sendResendEmail({
      to: order.email,
      subject: `Zinora Fits Order Confirmation — ${order.id}`,
      html: clientHtml,
    }),
    sendResendEmail({
      to: adminEmail,
      subject: `New Zinora Order ${order.id} (${fmt(order.totalNGN)})`,
      html: `<p>New order from <strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.email)}, ${escapeHtml(order.phone)}) in ${escapeHtml(order.city)}, ${escapeHtml(order.country)}.</p><p>Status: ${escapeHtml(order.status)} &middot; Payment: ${escapeHtml(order.paymentStatus)}</p><p>Total: ${escapeHtml(fmt(order.totalNGN))}</p>`,
    }),
  ]);
}

export async function sendInquiryAlertEmail(
  inquiry: ContactInquiry,
  business: BusinessProfile
): Promise<void> {
  if (!isEmailConfigured()) return;
  const adminEmail =
    (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim() || business.brandEmail;

  await sendResendEmail({
    to: adminEmail,
    subject: `New Atelier Inquiry (${inquiry.id}): ${inquiry.subject.replace(/[\r\n]+/g, " ")}`,
    html: `<p><strong>${escapeHtml(inquiry.name)}</strong> (${escapeHtml(inquiry.email)}) wrote:</p><blockquote>${escapeHtml(inquiry.message).replace(/\n/g, "<br/>")}</blockquote>`,
  });
}
