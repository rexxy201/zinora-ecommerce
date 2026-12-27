import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  isAdminAuthenticated,
  isUsingDefaultPasscode,
  revokeAdminSessionToken,
  verifyAdminPasscode,
} from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({
    authenticated: true,
    usingDefaultPasscode: isUsingDefaultPasscode(),
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, 12, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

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
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";

    const res = NextResponse.json({ ok: true, authenticated: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "strict",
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
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  revokeAdminSessionToken(token);

  const isHttps =
    request.url.startsWith("https://") ||
    request.headers.get("x-forwarded-proto") === "https";

  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
