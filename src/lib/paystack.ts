import crypto from "crypto";
import type { CurrencyCode, ExchangeRates } from "./currency";

function getPaystackSecret(): string {
  return (process.env.PAYSTACK_SECRET_KEY || "").trim();
}

export function isPaystackConfigured(): boolean {
  return getPaystackSecret().length > 0;
}

export function getPaystackMode(): "live" | "test" | "unconfigured" {
  const secret = getPaystackSecret();
  if (!secret) return "unconfigured";
  if (secret.startsWith("sk_live_")) return "live";
  return "test";
}

export function getPaystackCurrencyMode(): "ngn" | "multi" {
  const mode = (process.env.PAYSTACK_CURRENCY_MODE || "ngn").trim().toLowerCase();
  return mode === "multi" ? "multi" : "ngn";
}

export function computePaystackCharge(
  amountNGN: number,
  currency: CurrencyCode,
  rates: ExchangeRates
): { payCurrency: string; minorAmount: number } {
  const mode = getPaystackCurrencyMode();
  let payCurrency = "NGN";
  let minorAmount = Math.round(amountNGN * 100);

  if (mode === "multi" && currency === "USD" && rates.ngnPerUSD > 0) {
    payCurrency = "USD";
    minorAmount = Math.round((amountNGN / rates.ngnPerUSD) * 100);
  } else if (mode === "multi" && currency === "GBP" && rates.ngnPerGBP > 0) {
    payCurrency = "GBP";
    minorAmount = Math.round((amountNGN / rates.ngnPerGBP) * 100);
  }

  return { payCurrency, minorAmount };
}

export async function initializePaystackTransaction(params: {
  email: string;
  amountNGN: number;
  reference: string;
  currency: CurrencyCode;
  rates: ExchangeRates;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<{
  authorizationUrl: string;
  reference: string;
  payCurrency: string;
  minorAmount: number;
}> {
  const secret = getPaystackSecret();
  if (!secret) {
    throw new Error("Paystack is not configured.");
  }

  const { payCurrency, minorAmount } = computePaystackCharge(
    params.amountNGN,
    params.currency,
    params.rates
  );

  if (minorAmount <= 0) {
    throw new Error("Cannot initialize Paystack charge for zero total.");
  }

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: minorAmount,
      reference: params.reference,
      currency: payCurrency,
      callback_url: params.callbackUrl,
      metadata: params.metadata || {},
    }),
    cache: "no-store",
  });

  const data = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string; reference?: string };
  };

  if (!res.ok || !data.status || !data.data?.authorization_url) {
    throw new Error(
      data.message || `Paystack initialize failed (${res.status})`
    );
  }

  return {
    authorizationUrl: data.data.authorization_url,
    reference: data.data.reference || params.reference,
    payCurrency,
    minorAmount,
  };
}

export async function verifyPaystackTransaction(reference: string): Promise<{
  verified: boolean;
  status: string;
  reference: string;
  amount: number;
  currency: string;
}> {
  const secret = getPaystackSecret();
  if (!secret) {
    throw new Error("Paystack is not configured.");
  }

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
      },
      cache: "no-store",
    }
  );

  const payload = (await res.json()) as {
    status?: boolean;
    data?: {
      status?: string;
      reference?: string;
      amount?: number;
      currency?: string;
    };
  };

  if (!res.ok || !payload.status || !payload.data) {
    return {
      verified: false,
      status: "failed",
      reference,
      amount: 0,
      currency: "NGN",
    };
  }

  const txStatus = payload.data.status || "failed";
  return {
    verified: txStatus === "success",
    status: txStatus,
    reference: payload.data.reference || reference,
    amount: Number(payload.data.amount) || 0,
    currency: (payload.data.currency || "NGN").toUpperCase(),
  };
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secret = getPaystackSecret();
  if (!secret || !signatureHeader) return false;

  const expectedHex = crypto
    .createHmac("sha512", secret)
    .update(rawBody, "utf-8")
    .digest("hex");

  const a = Buffer.from(expectedHex, "utf-8");
  const b = Buffer.from(signatureHeader.trim().toLowerCase(), "utf-8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
