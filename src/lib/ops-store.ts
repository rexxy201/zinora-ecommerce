import { cache } from "react";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import {
  DEFAULT_BUSINESS_PROFILE,
  type BusinessProfile,
  type CurrencyCode,
} from "./currency";
export { DEFAULT_BUSINESS_PROFILE, type BusinessProfile };
import {
  isSupabaseConfigured,
  sbDeleteReturning,
  sbInsert,
  sbPatchReturning,
  sbSelect,
  sbUpsert,
} from "./supabase";

export type OrderStatus =
  | "Pending"
  | "Tailoring"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus =
  | "Unpaid"
  | "Pending Payment"
  | "Paid"
  | "Refunded";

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
  paymentStatus: PaymentStatus;
  paymentProvider?: "Paystack" | "Manual";
  paymentReference?: string;
  paymentCurrency?: string;
  paymentAmountMinor?: number;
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
  business: BusinessProfile;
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
  business: DEFAULT_BUSINESS_PROFILE,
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
        paymentStatus: "Paid",
        paymentProvider: "Paystack",
        paymentReference: "ZNR-8041",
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
        paymentStatus: "Paid",
        paymentProvider: "Paystack",
        paymentReference: "ZNR-8040",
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
        paymentStatus: "Paid",
        paymentProvider: "Paystack",
        paymentReference: "ZNR-8039",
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
        paymentStatus: "Paid",
        paymentProvider: "Manual",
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
        paymentStatus: "Pending Payment",
        paymentProvider: "Paystack",
        paymentReference: "ZNR-8037",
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

export const DEMO_ORDER_IDS = [
  "ZNR-8041",
  "ZNR-8040",
  "ZNR-8039",
  "ZNR-8038",
  "ZNR-8037",
];

export const DEMO_INQUIRY_IDS = ["INQ-302", "INQ-301"];

const DATA_DIR = path.join(process.cwd(), "data");
const OPS_FILE = path.join(DATA_DIR, "admin-ops.json");

interface SbOrderRow {
  id: string;
  created_at: string;
  customer_name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  address: string;
  notes?: string | null;
  currency: CurrencyCode;
  items: OrderItem[];
  subtotal_ngn: number;
  discount_ngn: number;
  promo_code?: string | null;
  shipping_ngn: number;
  total_ngn: number;
  status: OrderStatus;
  payment_status?: PaymentStatus;
  payment_provider?: "Paystack" | "Manual" | null;
  payment_reference?: string | null;
  payment_currency?: string | null;
  payment_amount_minor?: number | null;
}

interface SbInquiryRow {
  id: string;
  created_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
}

interface SbSubscriberRow {
  id: string;
  email: string;
  subscribed_at: string;
  source: string;
}

function mapSbOrder(row: SbOrderRow): OrderRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    customerName: row.customer_name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    country: row.country,
    address: row.address,
    notes: row.notes || undefined,
    currency: row.currency,
    items: Array.isArray(row.items) ? row.items : [],
    subtotalNGN: row.subtotal_ngn,
    discountNGN: row.discount_ngn,
    promoCode: row.promo_code || undefined,
    shippingNGN: row.shipping_ngn,
    totalNGN: row.total_ngn,
    status: row.status,
    paymentStatus: row.payment_status || "Unpaid",
    paymentProvider: row.payment_provider || undefined,
    paymentReference: row.payment_reference || undefined,
    paymentCurrency: row.payment_currency || undefined,
    paymentAmountMinor:
      typeof row.payment_amount_minor === "number"
        ? row.payment_amount_minor
        : undefined,
  };
}

function toSbOrderRow(order: OrderRecord): Record<string, unknown> {
  return {
    id: order.id,
    created_at: order.createdAt,
    customer_name: order.customerName,
    email: order.email,
    phone: order.phone,
    city: order.city,
    country: order.country,
    address: order.address,
    notes: order.notes ?? null,
    currency: order.currency,
    items: order.items,
    subtotal_ngn: order.subtotalNGN,
    discount_ngn: order.discountNGN,
    promo_code: order.promoCode ?? null,
    shipping_ngn: order.shippingNGN,
    total_ngn: order.totalNGN,
    status: order.status,
    payment_status: order.paymentStatus,
    payment_provider: order.paymentProvider ?? null,
    payment_reference: order.paymentReference ?? null,
    payment_currency: order.paymentCurrency ?? null,
    payment_amount_minor: order.paymentAmountMinor ?? null,
  };
}

function normalizeSettings(raw?: Partial<StoreSettings>): StoreSettings {
  if (!raw) return DEFAULT_STORE_SETTINGS;
  return {
    ...DEFAULT_STORE_SETTINGS,
    ...raw,
    promoCodes: Array.isArray(raw.promoCodes)
      ? raw.promoCodes
      : DEFAULT_STORE_SETTINGS.promoCodes,
    business: raw.business
      ? { ...DEFAULT_BUSINESS_PROFILE, ...raw.business }
      : DEFAULT_BUSINESS_PROFILE,
  };
}

function normalizeOrder(raw: OrderRecord): OrderRecord {
  return {
    ...raw,
    paymentStatus:
      raw.paymentStatus ||
      (raw.status === "Delivered" || raw.status === "Shipped"
        ? "Paid"
        : "Unpaid"),
  };
}

function makeOrderId(): string {
  return `ZNR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function makeInquiryId(): string {
  return `INQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function makeSubscriberId(): string {
  return `SUB-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function isSafeRef(value: string): boolean {
  return /^[a-zA-Z0-9._-]{1,64}$/.test(value);
}

export async function getStoreSettings(opts?: {
  strict?: boolean;
}): Promise<StoreSettings> {
  if (isSupabaseConfigured()) {
    try {
      const stateRows = await sbSelect<{ value: Partial<StoreSettings> }>(
        "zinora_store_state",
        "key=eq.settings&select=value"
      );
      return normalizeSettings(stateRows[0]?.value);
    } catch (err) {
      if (opts?.strict) throw err;
      return DEFAULT_STORE_SETTINGS;
    }
  }

  try {
    const raw = await fs.readFile(OPS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<AdminOpsData>;
    return normalizeSettings(parsed.settings);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (opts?.strict && code && code !== "ENOENT") {
      throw err;
    }
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function getOpsData(): Promise<AdminOpsData> {
  const defaults = getDefaultOpsData();

  if (isSupabaseConfigured()) {
    try {
      const [orderRows, inquiryRows, subRows, stateRows] = await Promise.all([
        sbSelect<SbOrderRow>("zinora_orders", "select=*&order=created_at.desc"),
        sbSelect<SbInquiryRow>(
          "zinora_inquiries",
          "select=*&order=created_at.desc"
        ),
        sbSelect<SbSubscriberRow>(
          "zinora_subscribers",
          "select=*&order=subscribed_at.desc"
        ),
        sbSelect<{ value: Partial<StoreSettings> }>(
          "zinora_store_state",
          "key=eq.settings&select=value"
        ),
      ]);

      return {
        orders: orderRows.map(mapSbOrder),
        inquiries: inquiryRows.map((i) => ({
          id: i.id,
          createdAt: i.created_at,
          name: i.name,
          email: i.email,
          subject: i.subject,
          message: i.message,
          status: i.status,
        })),
        subscribers: subRows.map((s) => ({
          id: s.id,
          email: s.email,
          subscribedAt: s.subscribed_at,
          source: s.source,
        })),
        settings: normalizeSettings(stateRows[0]?.value),
      };
    } catch {
      return defaults;
    }
  }

  try {
    const raw = await fs.readFile(OPS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<AdminOpsData>;
    return {
      orders: Array.isArray(parsed.orders)
        ? parsed.orders.map(normalizeOrder)
        : defaults.orders,
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries
        : defaults.inquiries,
      subscribers: Array.isArray(parsed.subscribers)
        ? parsed.subscribers
        : defaults.subscribers,
      settings: normalizeSettings(parsed.settings),
    };
  } catch {
    return defaults;
  }
}

export async function saveOpsData(data: AdminOpsData): Promise<void> {
  if (process.env.VERCEL === "1") {
    throw new Error(
      "Persistent writes on Vercel require SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables."
    );
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${OPS_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpFile, OPS_FILE);
}

export async function validatePromoCode(
  rawCode: string
): Promise<PromoCode | null> {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return null;
  const settings = await getStoreSettings();
  const match = settings.promoCodes.find(
    (p) => p.active && p.code.trim().toUpperCase() === normalized
  );
  return match || null;
}

export async function createOrder(
  input: Omit<OrderRecord, "id" | "createdAt" | "status"> & {
    status?: OrderStatus;
  }
): Promise<OrderRecord> {
  const id = makeOrderId();
  const order: OrderRecord = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
    status: input.status || "Pending",
    paymentStatus: input.paymentStatus || "Unpaid",
    paymentReference: input.paymentReference || id,
  };

  if (isSupabaseConfigured()) {
    await sbInsert("zinora_orders", toSbOrderRow(order));
    return order;
  }

  const data = await getOpsData();
  data.orders.unshift(order);
  await saveOpsData(data);
  return order;
}

export async function updateOrderRecord(
  id: string,
  patch: {
    status?: OrderStatus;
    paymentStatus?: PaymentStatus;
    notes?: string;
  }
): Promise<OrderRecord | null> {
  if (isSupabaseConfigured()) {
    const existing = await sbSelect<SbOrderRow>(
      "zinora_orders",
      `id=eq.${encodeURIComponent(id)}&select=*`
    );
    if (!existing[0]) return null;
    const sbPatchBody: Record<string, unknown> = {};
    if (patch.status) sbPatchBody.status = patch.status;
    if (patch.paymentStatus) sbPatchBody.payment_status = patch.paymentStatus;
    if (typeof patch.notes === "string") sbPatchBody.notes = patch.notes;
    const updatedRows = await sbPatchReturning<SbOrderRow>(
      "zinora_orders",
      `id=eq.${encodeURIComponent(id)}`,
      sbPatchBody
    );
    return updatedRows[0] ? mapSbOrder(updatedRows[0]) : null;
  }

  const data = await getOpsData();
  let updated: OrderRecord | null = null;
  data.orders = data.orders.map((order) => {
    if (order.id !== id) return order;
    updated = {
      ...order,
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.paymentStatus ? { paymentStatus: patch.paymentStatus } : {}),
      ...(typeof patch.notes === "string" ? { notes: patch.notes } : {}),
    };
    return updated;
  });
  if (!updated) return null;
  await saveOpsData(data);
  return updated;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  notes?: string
): Promise<OrderRecord | null> {
  return updateOrderRecord(id, { status, notes });
}

export async function findOrderByReference(
  referenceOrId: string
): Promise<OrderRecord | null> {
  const target = referenceOrId.trim();
  if (!target || !isSafeRef(target)) return null;

  if (isSupabaseConfigured()) {
    const encoded = encodeURIComponent(target);
    const rows = await sbSelect<SbOrderRow>(
      "zinora_orders",
      `or=(id.ilike.${encoded},payment_reference.ilike.${encoded})&limit=1&select=*`
    );
    return rows[0] ? mapSbOrder(rows[0]) : null;
  }

  const data = await getOpsData();
  const found = data.orders.find(
    (o) =>
      o.id.toLowerCase() === target.toLowerCase() ||
      (o.paymentReference &&
        o.paymentReference.toLowerCase() === target.toLowerCase())
  );
  return found || null;
}

export async function markOrderPaid(
  referenceOrId: string,
  provider: "Paystack" | "Manual" = "Paystack",
  verification?: { amountMinor?: number; currency?: string }
): Promise<{
  order: OrderRecord | null;
  newlyPaid: boolean;
  mismatch?: boolean;
}> {
  const target = referenceOrId.trim();
  if (!target) return { order: null, newlyPaid: false };

  const found = await findOrderByReference(target);
  if (!found) return { order: null, newlyPaid: false };

  if (found.paymentStatus === "Paid") {
    return { order: found, newlyPaid: false };
  }

  if (verification) {
    const expectedCurrency = (found.paymentCurrency || "NGN").toUpperCase();
    const expectedMinor =
      typeof found.paymentAmountMinor === "number"
        ? found.paymentAmountMinor
        : Math.round(found.totalNGN * 100);
    const actualCurrency = (verification.currency || "").toUpperCase();
    const actualMinor = verification.amountMinor;

    if (
      (actualCurrency && actualCurrency !== expectedCurrency) ||
      (typeof actualMinor === "number" && actualMinor < expectedMinor)
    ) {
      return { order: found, newlyPaid: false, mismatch: true };
    }
  }

  const nextStatus: OrderStatus =
    found.status === "Pending" ? "Tailoring" : found.status;

  if (isSupabaseConfigured()) {
    const patched = await sbPatchReturning<SbOrderRow>(
      "zinora_orders",
      `id=eq.${encodeURIComponent(found.id)}&payment_status=neq.Paid`,
      {
        payment_status: "Paid",
        payment_provider: provider,
        payment_reference: target,
        status: nextStatus,
      }
    );
    if (patched.length === 0) {
      const latest = await findOrderByReference(found.id);
      return { order: latest || found, newlyPaid: false };
    }
    return { order: mapSbOrder(patched[0]), newlyPaid: true };
  }

  const data = await getOpsData();
  const current = data.orders.find((o) => o.id === found.id);
  if (!current) return { order: null, newlyPaid: false };
  if (current.paymentStatus === "Paid") {
    return { order: current, newlyPaid: false };
  }

  const updatedOrder: OrderRecord = {
    ...current,
    paymentStatus: "Paid",
    paymentProvider: provider,
    paymentReference: target,
    status: current.status === "Pending" ? "Tailoring" : current.status,
  };
  data.orders = data.orders.map((o) =>
    o.id === current.id ? updatedOrder : o
  );
  await saveOpsData(data);
  return { order: updatedOrder, newlyPaid: true };
}

export async function findOrderForTracking(
  orderId: string,
  email: string
): Promise<OrderRecord | null> {
  const idClean = orderId.trim();
  const emailClean = email.trim().toLowerCase();
  if (!idClean || !emailClean || !isSafeRef(idClean)) return null;

  if (isSupabaseConfigured()) {
    const rows = await sbSelect<SbOrderRow>(
      "zinora_orders",
      `id=ilike.${encodeURIComponent(idClean)}&limit=1&select=*`
    );
    const match = rows[0];
    if (!match || match.email.toLowerCase() !== emailClean) return null;
    return mapSbOrder(match);
  }

  const data = await getOpsData();
  const found = data.orders.find(
    (o) =>
      o.id.toLowerCase() === idClean.toLowerCase() &&
      o.email.toLowerCase() === emailClean
  );
  return found || null;
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const deleted = await sbDeleteReturning<{ id: string }>(
      "zinora_orders",
      `id=eq.${encodeURIComponent(id)}`
    );
    return deleted.length > 0;
  }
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
  const inquiry: ContactInquiry = {
    id: makeInquiryId(),
    createdAt: new Date().toISOString(),
    name: input.name,
    email: input.email,
    subject: input.subject || "General Atelier Inquiry",
    message: input.message,
    status: "New",
  };

  if (isSupabaseConfigured()) {
    await sbInsert("zinora_inquiries", {
      id: inquiry.id,
      created_at: inquiry.createdAt,
      name: inquiry.name,
      email: inquiry.email,
      subject: inquiry.subject,
      message: inquiry.message,
      status: inquiry.status,
    });
    return inquiry;
  }

  const data = await getOpsData();
  data.inquiries.unshift(inquiry);
  await saveOpsData(data);
  return inquiry;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<ContactInquiry | null> {
  if (isSupabaseConfigured()) {
    const rows = await sbPatchReturning<SbInquiryRow>(
      "zinora_inquiries",
      `id=eq.${encodeURIComponent(id)}`,
      { status }
    );
    if (!rows[0]) return null;
    return {
      id: rows[0].id,
      createdAt: rows[0].created_at,
      name: rows[0].name,
      email: rows[0].email,
      subject: rows[0].subject,
      message: rows[0].message,
      status: rows[0].status,
    };
  }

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
  if (isSupabaseConfigured()) {
    const deleted = await sbDeleteReturning<{ id: string }>(
      "zinora_inquiries",
      `id=eq.${encodeURIComponent(id)}`
    );
    return deleted.length > 0;
  }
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

  if (isSupabaseConfigured()) {
    const existingRows = await sbSelect<SbSubscriberRow>(
      "zinora_subscribers",
      `email=eq.${encodeURIComponent(normalized)}&limit=1&select=*`
    );
    if (existingRows[0]) {
      return {
        subscriber: {
          id: existingRows[0].id,
          email: existingRows[0].email,
          subscribedAt: existingRows[0].subscribed_at,
          source: existingRows[0].source,
        },
        alreadySubscribed: true,
      };
    }

    const subscriber: NewsletterSubscriber = {
      id: makeSubscriberId(),
      email: normalized,
      subscribedAt: new Date().toISOString(),
      source,
    };
    await sbInsert("zinora_subscribers", {
      id: subscriber.id,
      email: subscriber.email,
      subscribed_at: subscriber.subscribedAt,
      source: subscriber.source,
    });
    return { subscriber, alreadySubscribed: false };
  }

  const data = await getOpsData();
  const existing = data.subscribers.find(
    (s) => s.email.toLowerCase() === normalized
  );
  if (existing) {
    return { subscriber: existing, alreadySubscribed: true };
  }
  const subscriber: NewsletterSubscriber = {
    id: makeSubscriberId(),
    email: normalized,
    subscribedAt: new Date().toISOString(),
    source,
  };
  data.subscribers.unshift(subscriber);
  await saveOpsData(data);
  return { subscriber, alreadySubscribed: false };
}

export async function deleteSubscriber(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const deleted = await sbDeleteReturning<{ id: string }>(
      "zinora_subscribers",
      `id=eq.${encodeURIComponent(id)}`
    );
    return deleted.length > 0;
  }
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
  const currentSettings = await getStoreSettings({ strict: true });
  const merged = normalizeSettings({
    ...currentSettings,
    ...patch,
    promoCodes: Array.isArray(patch.promoCodes)
      ? patch.promoCodes
      : currentSettings.promoCodes,
    business: patch.business
      ? { ...currentSettings.business, ...patch.business }
      : currentSettings.business,
  });

  if (isSupabaseConfigured()) {
    await sbUpsert("zinora_store_state", {
      key: "settings",
      value: merged,
      updated_at: new Date().toISOString(),
    });
    return merged;
  }

  const data = await getOpsData();
  data.settings = merged;
  await saveOpsData(data);
  return merged;
}

export async function clearDemoOpsData(): Promise<AdminOpsData> {
  const demoOrders = new Set(DEMO_ORDER_IDS);
  const demoInquiries = new Set(DEMO_INQUIRY_IDS);

  if (isSupabaseConfigured()) {
    await Promise.all([
      sbDeleteReturning<{ id: string }>(
        "zinora_orders",
        `id=in.(${DEMO_ORDER_IDS.map((id) => encodeURIComponent(id)).join(",")})`
      ),
      sbDeleteReturning<{ id: string }>(
        "zinora_inquiries",
        `id=in.(${DEMO_INQUIRY_IDS.map((id) => encodeURIComponent(id)).join(",")})`
      ),
    ]);
    return getOpsData();
  }

  const current = await getOpsData();
  const cleaned: AdminOpsData = {
    orders: current.orders.filter((o) => !demoOrders.has(o.id)),
    inquiries: current.inquiries.filter((i) => !demoInquiries.has(i.id)),
    subscribers: current.subscribers,
    settings: current.settings,
  };
  await saveOpsData(cleaned);
  return cleaned;
}

export const getCachedStoreSettings = cache(() => getStoreSettings());
