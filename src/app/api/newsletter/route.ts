import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/ops-store";
import { checkRateLimit, getClientIp, isValidEmail } from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`newsletter:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many subscription requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await request.json()) as { email?: string; source?: string };
    const email = (body.email || "").trim().toLowerCase();

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    await addSubscriber(
      email,
      (body.source || "Private List Banner").trim().slice(0, 80)
    );

    // Return uniform response to prevent subscriber email enumeration
    return NextResponse.json(
      { ok: true, message: "Welcome to the Zinora Private List." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to subscribe email." },
      { status: 500 }
    );
  }
}
