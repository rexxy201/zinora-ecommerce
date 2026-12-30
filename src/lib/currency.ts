export type CurrencyCode = "NGN" | "USD" | "GBP";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  /** Conversion rate from 1 NGN to target currency */
  rateFromNGN: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  NGN: {
    code: "NGN",
    symbol: "₦",
    label: "NGN (₦)",
    locale: "en-NG",
    rateFromNGN: 1,
  },
  USD: {
    code: "USD",
    symbol: "$",
    label: "USD ($)",
    locale: "en-US",
    rateFromNGN: 1 / 1550,
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    label: "GBP (£)",
    locale: "en-GB",
    rateFromNGN: 1 / 1950,
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = [
  CURRENCIES.NGN,
  CURRENCIES.USD,
  CURRENCIES.GBP,
];

export interface ExchangeRates {
  ngnPerUSD: number;
  ngnPerGBP: number;
}

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  ngnPerUSD: 1550,
  ngnPerGBP: 1950,
};

export interface BusinessProfile {
  brandEmail: string;
  phoneDisplay: string;
  whatsappNumber: string;
  studioAddress: string;
  atelierHours: string;
  instagramUrl: string;
  tiktokUrl: string;
  xUrl: string;
  facebookUrl: string;
  lightLogoUrl: string;
  darkLogoUrl: string;
  faviconUrl: string;
}

export const DEFAULT_BUSINESS_PROFILE: BusinessProfile = {
  brandEmail: "hello@zinorafits.com",
  phoneDisplay: "+234 800 946 672",
  whatsappNumber: "234800946672",
  studioAddress: "Victoria Island, Lagos, Nigeria",
  atelierHours: "Mon – Sat: 9AM – 6PM WAT",
  instagramUrl: "https://instagram.com/zinorafits",
  tiktokUrl: "https://tiktok.com/@zinorafits",
  xUrl: "https://x.com/zinorafits",
  facebookUrl: "https://facebook.com/zinorafits",
  lightLogoUrl: "",
  darkLogoUrl: "",
  faviconUrl: "",
};

export const FREE_SHIPPING_THRESHOLD_NGN = 100000;
export const FLAT_SHIPPING_NGN = 5000;

export function formatPrice(
  amountNGN: number,
  currency: CurrencyCode,
  rates?: ExchangeRates
): string {
  const config = CURRENCIES[currency];
  let rateFromNGN = config.rateFromNGN;
  if (currency === "USD") {
    const ngnPerUSD = rates?.ngnPerUSD ?? DEFAULT_EXCHANGE_RATES.ngnPerUSD;
    rateFromNGN = ngnPerUSD > 0 ? 1 / ngnPerUSD : config.rateFromNGN;
  } else if (currency === "GBP") {
    const ngnPerGBP = rates?.ngnPerGBP ?? DEFAULT_EXCHANGE_RATES.ngnPerGBP;
    rateFromNGN = ngnPerGBP > 0 ? 1 / ngnPerGBP : config.rateFromNGN;
  }

  const converted = amountNGN * rateFromNGN;

  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.code,
    minimumFractionDigits: currency === "NGN" ? 0 : 2,
    maximumFractionDigits: currency === "NGN" ? 0 : 2,
  }).format(converted);
}
