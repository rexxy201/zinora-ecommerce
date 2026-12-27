import { after, NextResponse } from "next/server";
import { sendInquiryAlertEmail } from "@/lib/email";
import { createInquiry, getStoreSettings } from "@/lib/ops-store";
import { checkRateLimit, getClientIp, isValidEmail } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`inquiries:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many inquiries submitted. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };

    const name = (body.name || "").trim().slice(0, 120);
    const email = (body.email || "").trim().toLowerCase();
    const subject = (body.subject || "").trim().slice(0, 160);
    const message = (body.message || "").trim().slice(0, 2000);

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email address, and message are required." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const [inquiry, settings] = await Promise.all([
      createInquiry({ name, email, subject, message }),
      getStoreSettings(),
    ]);

    after(async () => {
      await sendInquiryAlertEmail(inquiry, settings.business);
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}
