import { NextResponse } from "next/server";
import {
  currencyFromAcceptLanguage,
  currencyFromCountryCode,
} from "@/lib/geo-currency";

const GEO_HEADERS = [
  "x-vercel-ip-country",
  "x-nf-country-code",
  "cf-ipcountry",
  "cloudfront-viewer-country",
  "x-appengine-country",
  "x-country-code",
  "x-geo-country",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const overrideCountry = searchParams.get("country");

  let country: string | null = overrideCountry
    ? overrideCountry.trim().toUpperCase()
    : null;

  if (!country) {
    for (const h of GEO_HEADERS) {
      const val = request.headers.get(h);
      if (val && val.trim()) {
        country = val.trim().toUpperCase();
        break;
      }
    }
  }

  const fromGeo = currencyFromCountryCode(country);
  if (fromGeo) {
    return NextResponse.json(
      {
        country,
        currency: fromGeo,
        detected: true,
        source: "geo",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const fromLang = currencyFromAcceptLanguage(
    request.headers.get("accept-language")
  );
  return NextResponse.json(
    {
      country: null,
      currency: fromLang ?? "NGN",
      detected: false,
      source: "fallback",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
