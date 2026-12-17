import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  deleteInquiry,
  deleteSubscriber,
  getOpsData,
  InquiryStatus,
  updateInquiryStatus,
} from "@/lib/ops-store";

const VALID_INQUIRY_STATUSES: InquiryStatus[] = ["New", "Replied", "Archived"];

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const data = await getOpsData();
  return NextResponse.json({
    inquiries: data.inquiries,
    subscribers: data.subscribers,
  });
}

export async function PATCH(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const body = (await request.json()) as {
      id?: string;
      status?: InquiryStatus;
    };
    if (
      !body.id ||
      !body.status ||
      !VALID_INQUIRY_STATUSES.includes(body.status)
    ) {
      return NextResponse.json(
        { error: "Valid inquiry id and status are required." },
        { status: 400 }
      );
    }

    const updated = await updateInquiryStatus(body.id, body.status);
    if (!updated) {
      return NextResponse.json(
        { error: "Inquiry not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ inquiry: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update inquiry." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  try {
    const body = (await request.json()) as {
      kind?: "inquiry" | "subscriber";
      id?: string;
    };
    if (!body.id || !body.kind) {
      return NextResponse.json(
        { error: "Both kind and id are required." },
        { status: 400 }
      );
    }
    const ok =
      body.kind === "inquiry"
        ? await deleteInquiry(body.id)
        : await deleteSubscriber(body.id);
    if (!ok) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, kind: body.kind, id: body.id });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete inbox item." },
      { status: 500 }
    );
  }
}
