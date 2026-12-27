import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_SESSION_COOKIE = "zinora_admin_session";

const revokedTokens = new Map<string, number>();

function pruneRevokedTokens() {
  const now = Date.now();
  if (revokedTokens.size < 200) return;
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= now) revokedTokens.delete(jti);
  }
}

export function isUsingDefaultSessionSecret(): boolean {
  return !(process.env.ADMIN_SESSION_SECRET || "").trim();
}

export function isDeployedProduction(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.VERCEL ||
      process.env.RENDER ||
      process.env.RAILWAY_ENVIRONMENT
  );
}

function getSessionSecret(): string {
  const explicit = (process.env.ADMIN_SESSION_SECRET || "").trim();
  if (explicit) return explicit;
  const passcode = (process.env.ADMIN_PASSCODE || "").trim();
  if (passcode) {
    return crypto
      .createHash("sha256")
      .update(`zinora-session-derived-v2:${passcode}`)
      .digest("hex");
  }
  return "zinora-dev-fallback-session-v2";
}

export function getConfiguredPasscode(): string {
  return (process.env.ADMIN_PASSCODE || "ZINORA2026").trim();
}

export function isUsingDefaultPasscode(): boolean {
  return !(process.env.ADMIN_PASSCODE || "").trim();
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
  jti?: string;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

function decodeVerifiedPayload(token?: string): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = signPayload(encodedPayload);
  const sigBuf = Buffer.from(signature, "utf-8");
  const expectedBuf = Buffer.from(expectedSig, "utf-8");

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf-8");
    const parsed = JSON.parse(raw) as Partial<SessionPayload>;
    if (parsed.role !== "admin" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp <= Date.now()) return null;
    return {
      role: "admin",
      exp: parsed.exp,
      jti: typeof parsed.jti === "string" ? parsed.jti : undefined,
    };
  } catch {
    return null;
  }
}

export function createAdminSessionToken(remember = true): {
  token: string;
  maxAge: number;
} {
  const maxAge = remember ? 60 * 60 * 24 * 7 : 60 * 60 * 8;
  const payload: SessionPayload = {
    role: "admin",
    exp: Date.now() + maxAge * 1000,
    jti: crypto.randomBytes(8).toString("hex"),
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
  const payload = decodeVerifiedPayload(token);
  if (!payload) return false;
  if (payload.jti && revokedTokens.has(payload.jti)) {
    const exp = revokedTokens.get(payload.jti) || 0;
    if (exp > Date.now()) return false;
    revokedTokens.delete(payload.jti);
  }
  return true;
}

export function revokeAdminSessionToken(token?: string): void {
  const payload = decodeVerifiedPayload(token);
  if (!payload || !payload.jti) return;
  pruneRevokedTokens();
  revokedTokens.set(payload.jti, payload.exp);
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
