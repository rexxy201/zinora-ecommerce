import type { BusinessProfile, ContactInquiry, OrderRecord } from "./ops-store";

export function isEmailConfigured(): boolean {
  return (process.env.RESEND_API_KEY || "").trim().length > 0;
}

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://zinorafits.com")
    .trim()
    .replace(/\/+$/, "");
}

function formatNaira(ngn: number): string {
  return `₦${ngn.toLocaleString("en-NG")}`;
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
    await fetch("https://api.resend.com/emails", {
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
  } catch (err) {
    console.error("Failed to send Resend email:", err);
  }
}

export async function sendOrderConfirmationEmails(
  order: OrderRecord,
  business: BusinessProfile
): Promise<void> {
  if (!isEmailConfigured()) return;

  const trackUrl = `${getSiteUrl()}/track?order=${encodeURIComponent(order.id)}`;
  const adminEmail =
    (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim() || business.brandEmail;

  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;">${i.name} (${i.color} · ${i.size}) &times; ${i.quantity}</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e1ec;text-align:right;font-weight:600;">${formatNaira(i.priceNGN * i.quantity)}</td>
        </tr>`
    )
    .join("");

  const clientHtml = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;border:1px solid #e5e1ec;padding:28px;color:#111111;background:#ffffff;">
      <div style="height:2px;width:48px;background:#6d28d9;margin-bottom:14px;"></div>
      <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#6d28d9;font-family:sans-serif;font-weight:600;">Zinora Fits &bull; Order ${order.id}</div>
      <h1 style="font-size:26px;font-weight:400;margin:8px 0 14px;">Thank you for your order, ${order.customerName}</h1>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#6c6775;">
        We have received your order for bespoke finishing in our Lagos atelier. Current status: <strong>${order.status}</strong> (${order.paymentStatus}).
      </p>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;margin:20px 0;">
        ${itemsHtml}
        <tr>
          <td style="padding:12px 0;font-weight:700;">Total</td>
          <td style="padding:12px 0;text-align:right;font-weight:700;color:#6d28d9;">${formatNaira(order.totalNGN)}</td>
        </tr>
      </table>
      <a href="${trackUrl}" style="display:inline-block;padding:12px 24px;background:#6d28d9;color:#ffffff;text-decoration:none;font-family:sans-serif;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;font-weight:600;">
        Track Your Order
      </a>
      <p style="font-family:sans-serif;font-size:12px;color:#6c6775;margin-top:24px;border-top:1px solid #e5e1ec;padding-top:14px;">
        ${business.studioAddress} &bull; ${business.phoneDisplay}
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
      subject: `New Zinora Order ${order.id} (${formatNaira(order.totalNGN)})`,
      html: `<p>New order from <strong>${order.customerName}</strong> (${order.email}, ${order.phone}) in ${order.city}, ${order.country}.</p><p>Status: ${order.status} · Payment: ${order.paymentStatus}</p><p>Total: ${formatNaira(order.totalNGN)}</p>`,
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
    subject: `New Atelier Inquiry (${inquiry.id}): ${inquiry.subject}`,
    html: `<p><strong>${inquiry.name}</strong> (${inquiry.email}) wrote:</p><blockquote>${inquiry.message}</blockquote>`,
  });
}
