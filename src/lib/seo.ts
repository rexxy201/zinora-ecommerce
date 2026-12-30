import type { Product } from "@/data/products";
import type { BusinessProfile, StoreSettings } from "./ops-store";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://zinorafits.com")
    .trim()
    .replace(/\/+$/, "");
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return getSiteUrl();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const siteUrl = getSiteUrl();
  return `${siteUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export function truncateMetaDescription(text: string, maxLen = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,;:\-–—\s]+$/, "")}…`;
}

export interface CategorySeoInfo {
  title: string;
  description: string;
  canonical: string;
  heading: string;
  schemaCategory: string;
}

export function getCategorySeo(category?: string): CategorySeoInfo {
  switch (category) {
    case "men":
      return {
        title: "Men's Nigerian Tailoring, Senator Kaftans & Agbada",
        description:
          "Shop men's bespoke senator kaftans, embroidered short agbada sets, and luxury linen tailoring handcrafted in Lagos with worldwide DHL delivery.",
        canonical: "/shop?category=men",
        heading: "Men's Tailoring",
        schemaCategory:
          "Apparel & Accessories > Clothing > Men's African Tailoring",
      };
    case "women":
      return {
        title: "Women's African Couture, Silk Boubous & Adire Sets",
        description:
          "Explore luxury women's silk boubous, hand-dyed adire tailored two-pieces, and heritage evening gowns handcrafted in Lagos by Zinora Fits.",
        canonical: "/shop?category=women",
        heading: "Women's Couture",
        schemaCategory:
          "Apparel & Accessories > Clothing > Women's African Couture",
      };
    case "children":
      return {
        title: "Children's Luxury African Celebration & Heritage Wear",
        description:
          "Discover breathable organic cotton agbada sets and celebration gowns for children handcrafted in Lagos, Nigeria with 14-day size exchanges.",
        canonical: "/shop?category=children",
        heading: "Children's Heritage",
        schemaCategory:
          "Apparel & Accessories > Clothing > Children's Heritage Wear",
      };
    default:
      return {
        title: "Shop Luxury African Fashion — Men, Women & Children",
        description:
          "Browse contemporary Nigerian kaftans, silk boubous, adire two-pieces, and children's heritage wear handcrafted in Lagos with express UK, USA & Nigeria delivery.",
        canonical: "/shop",
        heading: "The Zinora Archive",
        schemaCategory: "Apparel & Accessories > Clothing",
      };
  }
}

export function buildOrganizationAndStoreJsonLd(business: BusinessProfile) {
  const siteUrl = getSiteUrl();
  const sameAs = [
    business.instagramUrl,
    business.tiktokUrl,
    business.xUrl,
    business.facebookUrl,
  ]
    .map((u) => (u || "").trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const postalAddress = {
    "@type": "PostalAddress",
    streetAddress: business.studioAddress || "Victoria Island, Lagos, Nigeria",
    addressLocality: "Lagos",
    addressRegion: "Lagos State",
    addressCountry: "NG",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Zinora Fits",
        alternateName: "ZinoraFits",
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: toAbsoluteUrl(
            business.lightLogoUrl || business.faviconUrl || "/icons/icon-512.png"
          ),
        },
        email: business.brandEmail,
        telephone: business.phoneDisplay,
        ...(sameAs.length > 0 ? { sameAs } : {}),
        address: postalAddress,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: business.brandEmail,
          telephone: business.phoneDisplay,
          availableLanguage: ["English"],
          areaServed: ["NG", "GB", "US"],
        },
      },
      {
        "@type": "ClothingStore",
        "@id": `${siteUrl}/#store`,
        name: "Zinora Fits Atelier",
        url: siteUrl,
        image: `${siteUrl}/opengraph-image`,
        email: business.brandEmail,
        telephone: business.phoneDisplay,
        priceRange: "₦₦-₦₦₦",
        currenciesAccepted: "NGN, GBP, USD",
        paymentAccepted: "Card, Bank Transfer, Paystack",
        address: postalAddress,
        areaServed: ["Nigeria", "United Kingdom", "United States"],
        parentOrganization: {
          "@id": `${siteUrl}/#organization`,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "Zinora Fits",
        alternateName: "ZinoraFits",
        url: siteUrl,
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(product: Product, settings: StoreSettings) {
  const url = toAbsoluteUrl(`/products/${encodeURIComponent(product.slug)}`);
  const images = Array.from(
    new Set([product.image, ...(product.gallery || [])].filter(Boolean))
  ).map(toAbsoluteUrl);
  const isOutOfStock = product.inStock === false || product.stockCount === 0;
  const shippingCost =
    product.priceNGN >= settings.freeShippingThresholdNGN
      ? 0
      : settings.flatShippingNGN;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    mpn: product.sku,
    category: getCategorySeo(product.category).schemaCategory,
    brand: {
      "@type": "Brand",
      name: "Zinora Fits",
    },
    image: images,
    ...(product.colors.length > 0
      ? { color: product.colors.map((c) => c.name).join(", ") }
      : {}),
    ...(product.sizes.length > 0 ? { size: product.sizes } : {}),
    ...(product.fabricAndCare ? { material: product.fabricAndCare } : {}),
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "NGN",
      price: product.priceNGN,
      availability: isOutOfStock
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Zinora Fits",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: shippingCost,
          currency: "NGN",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "NG",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 4,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: ["NG", "GB", "US"],
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
    },
  };
}

export function buildCollectionItemListJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  products: Product[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.title,
    description: opts.description,
    url: toAbsoluteUrl(opts.path),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opts.products.length,
      itemListElement: opts.products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: toAbsoluteUrl(`/products/${encodeURIComponent(product.slug)}`),
        name: product.name,
        image: toAbsoluteUrl(product.image),
      })),
    },
  };
}

export function buildPoliciesFaqJsonLd(settings: StoreSettings) {
  const { business } = settings;
  const formattedThreshold = `₦${settings.freeShippingThresholdNGN.toLocaleString("en-NG")}`;
  const formattedFlat = `₦${settings.flatShippingNGN.toLocaleString("en-NG")}`;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How fast is shipping in Lagos and internationally to the UK & USA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `Orders within Lagos qualify for complimentary courier delivery on purchases above ${formattedThreshold} (otherwise a flat fee of ${formattedFlat}). Ready-to-wear orders dispatch same or next business day, bespoke or custom-hemmed pieces require 2–4 atelier days, and international deliveries to the UK, Europe, and North America arrive via tracked DHL Express in 3–7 business days.`,
        },
      },
      {
        "@type": "Question",
        name: "What is Zinora Fits' exchange and alterations policy?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "If your garment requires a sleeve, waist, or length refinement within 14 days of delivery, our Victoria Island atelier provides complimentary alterations or size exchanges on unworn items with original tags.",
        },
      },
      {
        "@type": "Question",
        name: "How are client measurements and checkout payments protected?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Client shipping details, contact numbers, and bespoke tailoring notes submitted at checkout are used strictly to fulfill your order and send delivery notifications. Payment card processing is handled securely through encrypted Paystack checkout sessions.",
        },
      },
      {
        "@type": "Question",
        name: "How can I inquire about custom aso-ebi or groomsmen commissions?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `Questions about bulk groomsmen commissions, aso-ebi fabrics, or order modifications can be directed to ${business.brandEmail} or ${business.phoneDisplay} (${business.atelierHours}).`,
        },
      },
    ],
  };
}
