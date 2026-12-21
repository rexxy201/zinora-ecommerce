import { NextResponse } from "next/server";
import { sendInquiryAlertEmail } from "@/lib/email";
import { createInquiry, getOpsData } from "@/lib/ops-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
    };

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const subject = (body.subject || "").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email address, and message are required." },
        { status: 400 }
      );
    }

    const [inquiry, ops] = await Promise.all([
      createInquiry({ name, email, subject, message }),
      getOpsData(),
    ]);

    void sendInquiryAlertEmail(inquiry, ops.settings.business);
    return NextResponse.json({ inquiry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit inquiry." },
      { status: 500 }
    );
  }
}
