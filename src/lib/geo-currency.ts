import type { CurrencyCode } from "@/lib/currency";

/**
 * ISO 3166-1 alpha-2 codes for the United Kingdom, Crown Dependencies,
 * and British Overseas Territories where GBP (£) is standard or preferred.
 */
export const UK_AND_TERRITORY_CODES = new Set([
  "GB",
  "UK",
  "GG", // Guernsey
  "JE", // Jersey
  "IM", // Isle of Man
  "GI", // Gibraltar
  "BM", // Bermuda
  "KY", // Cayman Islands
  "VG", // British Virgin Islands
  "TC", // Turks and Caicos
  "AI", // Anguilla
  "MS", // Montserrat
  "FK", // Falkland Islands
  "SH", // Saint Helena, Ascension and Tristan da Cunha
  "PN", // Pitcairn Islands
  "GS", // South Georgia & South Sandwich Islands
  "IO", // British Indian Ocean Territory
]);

const UK_AND_TERRITORY_TIMEZONES = new Set([
  "Europe/London",
  "Europe/Guernsey",
  "Europe/Jersey",
  "Europe/Isle_of_Man",
  "Europe/Gibraltar",
  "Atlantic/Bermuda",
  "Atlantic/Stanley",
  "Atlantic/St_Helena",
  "America/Cayman",
  "America/Tortola",
  "America/Grand_Turk",
  "America/Anguilla",
  "America/Montserrat",
  "Pacific/Pitcairn",
]);

export function currencyFromCountryCode(
  country?: string | null
): CurrencyCode | null {
  if (!country) return null;
  const code = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1") {
    return null;
  }
  if (code === "NG") return "NGN";
  if (UK_AND_TERRITORY_CODES.has(code)) return "GBP";
  return "USD";
}

export function currencyFromAcceptLanguage(
  header?: string | null
): CurrencyCode | null {
  if (!header) return null;
  const firstTag = header.split(",")[0]?.split(";")[0]?.trim();
  if (!firstTag) return null;
  const parts = firstTag.split(/[-_]/);
  if (parts.length < 2) return null;
  const region = parts[parts.length - 1];
  return currencyFromCountryCode(region);
}

export function inferCurrencyFromBrowser(): CurrencyCode {
  if (typeof window === "undefined") return "NGN";

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (tz === "Africa/Lagos") return "NGN";
      if (UK_AND_TERRITORY_TIMEZONES.has(tz)) return "GBP";
      if (tz.includes("/") && !tz.startsWith("Etc/") && !tz.startsWith("UTC")) {
        return "USD";
      }
    }
  } catch {
    // Ignore Intl errors
  }

  try {
    const lang =
      (Array.isArray(navigator.languages) && navigator.languages[0]) ||
      navigator.language;
    const fromLang = currencyFromAcceptLanguage(lang);
    if (fromLang) return fromLang;
  } catch {
    // Ignore navigator errors
  }

  return "NGN";
}
