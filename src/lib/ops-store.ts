import fs from "fs/promises";
import path from "path";
import type { CurrencyCode } from "./currency";

export type OrderStatus =
  | "Pending"
  | "Tailoring"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface OrderItem {
  slug: string;
  name: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  priceNGN: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  address: string;
  notes?: string;
  currency: CurrencyCode;
  items: OrderItem[];
  subtotalNGN: number;
  discountNGN: number;
  promoCode?: string;
  shippingNGN: number;
  totalNGN: number;
  status: OrderStatus;
}

export type InquiryStatus = "New" | "Replied" | "Archived";

export interface ContactInquiry {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
  source: string;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  active: boolean;
  description: string;
}

export interface StoreSettings {
  freeShippingThresholdNGN: number;
  flatShippingNGN: number;
  ngnPerUSD: number;
  ngnPerGBP: number;
  promoCodes: PromoCode[];
}

export interface AdminOpsData {
  orders: OrderRecord[];
  inquiries: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
  settings: StoreSettings;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  freeShippingThresholdNGN: 100000,
  flatShippingNGN: 5000,
  ngnPerUSD: 1550,
  ngnPerGBP: 1950,
  promoCodes: [
    {
      code: "ZINORA10",
      discountPercent: 10,
      active: true,
      description: "10% welcome privilege for first-time clients",
    },
    {
      code: "ATELIER15",
      discountPercent: 15,
      active: true,
      description: "15% private list VIP discount",
    },
  ],
};

function daysAgoIso(daysAgo: number, hoursOffset = 10): string {
  const d = new Date(Date.now() - daysAgo * 86400000);
  d.setUTCHours(hoursOffset, 24, 0, 0);
  return d.toISOString();
}

export function getDefaultOpsData(): AdminOpsData {
  return {
    orders: [
      {
        id: "ZNR-8041",
        createdAt: daysAgoIso(0, 11),
        customerName: "Emmanuel Bassey",
        email: "emmanuel.bassey@example.co.uk",
        phone: "+44 7700 900412",
        city: "Mayfair, London",
        country: "GB",
        address: "18 Carlos Place, Mayfair, London W1K 3AR",
        notes: "Slight sleeve taper — gala fitting this Friday.",
        currency: "GBP",
        items: [
          {
            slug: "eko-gold-senator-kaftan",
            name: "Eko Gold Senator Kaftan",
            image: "/images/men-kaftan.jpg",
            color: "Deep Espresso",
            size: "L",
            quantity: 2,
            priceNGN: 85000,
          },
        ],
        subtotalNGN: 170000,
        discountNGN: 0,
        shippingNGN: 0,
        totalNGN: 170000,
        status: "Shipped",
      },
      {
        id: "ZNR-8040",
        createdAt: daysAgoIso(1, 14),
        customerName: "Amara Okafor",
        email: "amara.okafor@example.ng",
        phone: "+234 803 411 9022",
        city: "Victoria Island, Lagos",
        country: "NG",
        address: "24 Adeola Odeku St, Victoria Island, Lagos",
        currency: "NGN",
        items: [
          {
            slug: "oba-emerald-silk-boubou",
            name: "Oba Emerald Silk Boubou",
            image: "/images/women-boubou.jpg",
            color: "Royal Emerald",
            size: "M/L",
            quantity: 1,
            priceNGN: 145000,
          },
        ],
        subtotalNGN: 145000,
        discountNGN: 14500,
        promoCode: "ZINORA10",
        shippingNGN: 0,
        totalNGN: 130500,
        status: "Tailoring",
      },
      {
        id: "ZNR-8039",
        createdAt: daysAgoIso(3, 16),
        customerName: "David Mensah",
        email: "dmensah@example.com",
        phone: "+1 917 555 0184",
        city: "Brooklyn, New York",
        country: "US",
        address: "142 Bergen Street, Brooklyn, NY 11217",
        currency: "USD",
        items: [
          {
            slug: "royal-ivory-short-agbada",
            name: "Royal Ivory Short Agbada",
            image: "/images/men-agbada.jpg",
            color: "Royal Ivory",
            size: "XL",
            quantity: 2,
            priceNGN: 92000,
          },
        ],
        subtotalNGN: 184000,
        discountNGN: 0,
        shippingNGN: 0,
        totalNGN: 184000,
        status: "Delivered",
      },
      {
        id: "ZNR-8038",
        createdAt: daysAgoIso(6, 9),
        customerName: "Chioma Adeleke",
        email: "chioma.a@example.ng",
        phone: "+234 809 221 7740",
        city: "Maitama, Abuja",
        country: "NG",
        address: "9 Gana Street, Maitama, Abuja",
        currency: "NGN",
        items: [
          {
            slug: "ife-adire-tailored-suit",
            name: "Ife Adire Tailored Suit",
            image: "/images/women-adire.jpg",
            color: "Terracotta",
            size: "S",
            quantity: 1,
            priceNGN: 115000,
          },
        ],
        subtotalNGN: 115000,
        discountNGN: 0,
        shippingNGN: 0,
        totalNGN: 115000,
        status: "Delivered",
      },
      {
        id: "ZNR-8037",
        createdAt: daysAgoIso(11, 15),
        customerName: "Sophia Reid",
        email: "s.reid@jersey-mail.je",
        phone: "+44 1534 555290",
        city: "St. Helier, Jersey",
        country: "JE",
        address: "11 King Street, St Helier, Jersey JE2 4WF",
        notes: "Include fabric garment bag for travel.",
        currency: "GBP",
        items: [
          {
            slug: "zaria-champagne-silk-gown",
            name: "Zaria Champagne Silk Gown",
            image: "/images/women-dress.jpg",
            color: "Champagne Gold",
            size: "M",
            quantity: 1,
            priceNGN: 125000,
          },
          {
            slug: "little-royals-celebration-set",
            name: "Little Royals Celebration Set",
            image: "/images/children-set.jpg",
            color: "Warm Cream",
            size: "4-5Y",
            quantity: 1,
            priceNGN: 48000,
          },
        ],
        subtotalNGN: 173000,
        discountNGN: 0,
        shippingNGN: 0,
        totalNGN: 173000,
        status: "Pending",
      },
    ],
    inquiries: [
      {
        id: "INQ-302",
        createdAt: daysAgoIso(0, 8),
        name: "Toluwase Adeyemi",
        email: "tolu.adeyemi@example.ng",
        subject: "Groomsmen Kaftan Order (6 Pieces)",
        message:
          "Hello Zinora atelier, we would like custom embroidered Senator Kaftans in midnight charcoal for six groomsmen ahead of our January Lagos ceremony.",
        status: "New",
      },
      {
        id: "INQ-301",
        createdAt: daysAgoIso(2, 13),
        name: "Naomi Campbell-Grant",
        email: "naomi.grant@example.co.uk",
        subject: "UK Trunk Fitting & Custom Length",
        message:
          "Can the Oba Emerald Silk Boubou be tailored to a 57-inch shoulder-to-hem length and shipped via DHL Express to Manchester?",
        status: "Replied",
      },
    ],
    subscribers: [
      {
        id: "SUB-103",
        email: "amara.okafor@example.ng",
        subscribedAt: daysAgoIso(1, 10),
        source: "Private List Banner",
      },
      {
        id: "SUB-102",
        email: "emmanuel.bassey@example.co.uk",
        subscribedAt: daysAgoIso(4, 15),
        source: "Private List Banner",
      },
      {
        id: "SUB-101",
        email: "dmensah@example.com",
        subscribedAt: daysAgoIso(9, 12),
        source: "Checkout Opt-In",
      },
    ],
    settings: DEFAULT_STORE_SETTINGS,
  };
}

const DATA_DIR = path.join(process.cwd(), "data");
const OPS_FILE = path.join(DATA_DIR, "admin-ops.json");

export async function getOpsData(): Promise<AdminOpsData> {
  const defaults = getDefaultOpsData();
  try {
    const raw = await fs.readFile(OPS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<AdminOpsData>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : defaults.orders,
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : defaults.inquiries,
      subscribers: Array.isArray(parsed.subscribers)
        ? parsed.subscribers
        : defaults.subscribers,
      settings: parsed.settings
        ? {
            ...defaults.settings,
            ...parsed.settings,
            promoCodes: Array.isArray(parsed.settings.promoCodes)
              ? parsed.settings.promoCodes
              : defaults.settings.promoCodes,
          }
        : defaults.settings,
    };
  } catch {
    return defaults;
  }
}

export async function saveOpsData(data: AdminOpsData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OPS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

export async function validatePromoCode(
  rawCode: string
): Promise<PromoCode | null> {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return null;
  const data = await getOpsData();
  const match = data.settings.promoCodes.find(
    (p) => p.active && p.code.trim().toUpperCase() === normalized
  );
  return match || null;
}

export async function createOrder(
  input: Omit<OrderRecord, "id" | "createdAt" | "status">
): Promise<OrderRecord> {
  const data = await getOpsData();
  const nextSeq =
    8042 +
    data.orders.filter((o) => !o.id.startsWith("ZNR-803") && o.id !== "ZNR-8040" && o.id !== "ZNR-8041").length;
  const order: OrderRecord = {
    ...input,
    id: `ZNR-${nextSeq}-${Math.floor(10 + Math.random() * 89)}`.replace(
      /ZNR-(\d+)-\d+/,
      (_, n) => {
        const exists = data.orders.some((o) => o.id === `ZNR-${n}`);
        return exists
          ? `ZNR-${Date.now().toString().slice(-4)}`
          : `ZNR-${n}`;
      }
    ),
    createdAt: new Date().toISOString(),
    status: "Pending",
  };
  data.orders.unshift(order);
  await saveOpsData(data);
  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  notes?: string
): Promise<OrderRecord | null> {
  const data = await getOpsData();
  let updated: OrderRecord | null = null;
  data.orders = data.orders.map((order) => {
    if (order.id !== id) return order;
    updated = {
      ...order,
      status,
      ...(typeof notes === "string" ? { notes } : {}),
    };
    return updated;
  });
  if (!updated) return null;
  await saveOpsData(data);
  return updated;
}

export async function deleteOrder(id: string): Promise<boolean> {
  const data = await getOpsData();
  const next = data.orders.filter((o) => o.id !== id);
  if (next.length === data.orders.length) return false;
  data.orders = next;
  await saveOpsData(data);
  return true;
}

export async function createInquiry(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactInquiry> {
  const data = await getOpsData();
  const inquiry: ContactInquiry = {
    id: `INQ-${Date.now().toString().slice(-5)}`,
    createdAt: new Date().toISOString(),
    name: input.name,
    email: input.email,
    subject: input.subject || "General Atelier Inquiry",
    message: input.message,
    status: "New",
  };
  data.inquiries.unshift(inquiry);
  await saveOpsData(data);
  return inquiry;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<ContactInquiry | null> {
  const data = await getOpsData();
  let updated: ContactInquiry | null = null;
  data.inquiries = data.inquiries.map((inq) => {
    if (inq.id !== id) return inq;
    updated = { ...inq, status };
    return updated;
  });
  if (!updated) return null;
  await saveOpsData(data);
  return updated;
}

export async function deleteInquiry(id: string): Promise<boolean> {
  const data = await getOpsData();
  const next = data.inquiries.filter((i) => i.id !== id);
  if (next.length === data.inquiries.length) return false;
  data.inquiries = next;
  await saveOpsData(data);
  return true;
}

export async function addSubscriber(
  email: string,
  source = "Private List Banner"
): Promise<{ subscriber: NewsletterSubscriber; alreadySubscribed: boolean }> {
  const normalized = email.trim().toLowerCase();
  const data = await getOpsData();
  const existing = data.subscribers.find(
    (s) => s.email.toLowerCase() === normalized
  );
  if (existing) {
    return { subscriber: existing, alreadySubscribed: true };
  }
  const subscriber: NewsletterSubscriber = {
    id: `SUB-${Date.now().toString().slice(-5)}`,
    email: normalized,
    subscribedAt: new Date().toISOString(),
    source,
  };
  data.subscribers.unshift(subscriber);
  await saveOpsData(data);
  return { subscriber, alreadySubscribed: false };
}

export async function deleteSubscriber(id: string): Promise<boolean> {
  const data = await getOpsData();
  const next = data.subscribers.filter((s) => s.id !== id);
  if (next.length === data.subscribers.length) return false;
  data.subscribers = next;
  await saveOpsData(data);
  return true;
}

export async function updateStoreSettings(
  patch: Partial<StoreSettings>
): Promise<StoreSettings> {
  const data = await getOpsData();
  data.settings = {
    ...data.settings,
    ...patch,
    promoCodes: Array.isArray(patch.promoCodes)
      ? patch.promoCodes
      : data.settings.promoCodes,
  };
  await saveOpsData(data);
  return data.settings;
}
