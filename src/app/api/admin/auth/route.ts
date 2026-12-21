import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  isAdminAuthenticated,
  isUsingDefaultPasscode,
  verifyAdminPasscode,
} from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    usingDefaultPasscode: isUsingDefaultPasscode(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      passcode?: string;
      remember?: boolean;
    };
    const passcode = typeof body.passcode === "string" ? body.passcode : "";

    if (!verifyAdminPasscode(passcode)) {
      return NextResponse.json(
        { error: "Incorrect atelier passcode. Please try again." },
        { status: 401 }
      );
    }

    const remember = body.remember !== false;
    const { token, maxAge } = createAdminSessionToken(remember);
    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://");

    const res = NextResponse.json({ ok: true, authenticated: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid authentication request." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
