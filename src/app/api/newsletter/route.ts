import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/ops-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; source?: string };
    const email = (body.email || "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const result = await addSubscriber(
      email,
      (body.source || "Private List Banner").trim()
    );
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to subscribe email." },
      { status: 500 }
    );
  }
}
