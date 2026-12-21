import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "zinora_admin_session";

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "zinora-atelier-session-secret-v1"
  );
}

export function getConfiguredPasscode(): string {
  return (process.env.ADMIN_PASSCODE || "ZINORA2026").trim();
}

export function isUsingDefaultPasscode(): boolean {
  return !process.env.ADMIN_PASSCODE;
}

export function verifyAdminPasscode(input: string): boolean {
  const configured = getConfiguredPasscode();
  const normalizedInput = isUsingDefaultPasscode()
    ? input.trim().toUpperCase()
    : input.trim();
  const normalizedTarget = isUsingDefaultPasscode()
    ? configured.toUpperCase()
    : configured;

  const hashA = crypto.createHash("sha256").update(normalizedInput).digest();
  const hashB = crypto.createHash("sha256").update(normalizedTarget).digest();

  return (
    normalizedInput.length > 0 && crypto.timingSafeEqual(hashA, hashB)
  );
}

interface SessionPayload {
  role: "admin";
  exp: number;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createAdminSessionToken(remember = true): {
  token: string;
  maxAge: number;
} {
  const maxAge = remember ? 60 * 60 * 24 * 7 : 60 * 60 * 8; // 7 days or 8 hours
  const payload: SessionPayload = {
    role: "admin",
    exp: Date.now() + maxAge * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const signature = signPayload(encodedPayload);
  return {
    token: `${encodedPayload}.${signature}`,
    maxAge,
  };
}

export function verifyAdminSessionToken(token?: string): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = signPayload(encodedPayload);
  const sigBuf = Buffer.from(signature, "utf-8");
  const expectedBuf = Buffer.from(expectedSig, "utf-8");

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return false;
  }

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf-8");
    const parsed = JSON.parse(raw) as Partial<SessionPayload>;
    if (parsed.role !== "admin" || typeof parsed.exp !== "number") {
      return false;
    }
    return parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdminApi(): Promise<NextResponse | null> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
