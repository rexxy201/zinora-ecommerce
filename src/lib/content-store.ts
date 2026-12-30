import { cache } from "react";
import fs from "fs/promises";
import path from "path";
import {
  Category,
  GALLERY_ITEMS,
  PRODUCTS,
  Product,
} from "@/data/products";
import {
  isSupabaseConfigured,
  sbListStorageImages,
  sbSelect,
  sbUpsert,
} from "./supabase";

export interface HeroSlide {
  id: string;
  image: string;
  eyebrow: string;
  titleMain: string;
  titleAccent: string;
  tagline: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface CollectionItem {
  id: Category;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export interface AboutContent {
  title: string;
  image: string;
  paragraph1: string;
  paragraph2: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  slug: string;
}

export interface StoreContent {
  heroSlides: HeroSlide[];
  collections: CollectionItem[];
  about: AboutContent;
  products: Product[];
  gallery: GalleryItem[];
}

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-1",
    image: "/images/women-boubou.jpg",
    eyebrow: "Est. 2024 — Lagos, Nigeria",
    titleMain: "Zinora",
    titleAccent: "Fits",
    tagline: "Affordable Luxury Fashion",
    description:
      "Elevated African fashion for men, women, and children. Where heritage meets modern elegance — crafted with pride, worn with confidence.",
    primaryCtaLabel: "Shop Collection",
    primaryCtaHref: "/shop",
    secondaryCtaLabel: "Our Story",
    secondaryCtaHref: "/#about",
  },
  {
    id: "slide-2",
    image: "/images/women-dress.jpg",
    eyebrow: "New Arrivals · Women",
    titleMain: "Silk &",
    titleAccent: "Heritage",
    tagline: "Luminous Lagos Silhouettes",
    description:
      "Hand-finished woven jacquard gowns and tailored adire two-pieces designed to move with effortless poise.",
    primaryCtaLabel: "Explore Women",
    primaryCtaHref: "/shop?category=women",
    secondaryCtaLabel: "View Lookbook",
    secondaryCtaHref: "/#gallery",
  },
  {
    id: "slide-3",
    image: "/images/men-kaftan.jpg",
    eyebrow: "Lagos Atelier · Men",
    titleMain: "Modern",
    titleAccent: "Tailoring",
    tagline: "Senator Kaftans & Linen Sets",
    description:
      "Precision-cut cotton-cashmere suiting and contemporary ceremonial tunics finished with subtle embroidery.",
    primaryCtaLabel: "Explore Men",
    primaryCtaHref: "/shop?category=men",
    secondaryCtaLabel: "Bespoke Story",
    secondaryCtaHref: "/#about",
  },
];

export const DEFAULT_COLLECTIONS: CollectionItem[] = [
  {
    id: "men",
    title: "Men",
    subtitle: "Sharp tailoring meets African streetwear",
    image: "/images/men-kaftan.jpg",
    href: "/shop?category=men",
  },
  {
    id: "women",
    title: "Women",
    subtitle: "Elegant pieces rooted in cultural heritage",
    image: "/images/women-dress.jpg",
    href: "/shop?category=women",
  },
  {
    id: "children",
    title: "Children",
    subtitle: "Playful luxury for the next generation",
    image: "/images/children-set.jpg",
    href: "/shop?category=children",
  },
];

export const DEFAULT_ABOUT: AboutContent = {
  title: "Crafted with African Pride",
  image: "/images/atelier-craft.jpg",
  paragraph1:
    "Zinora Fits was born from a simple belief: luxury fashion should be accessible to everyone. Rooted in the vibrant culture of Africa, we create pieces that honor traditional craftsmanship while embracing modern design.",
  paragraph2:
    "From hand-selected fabrics to meticulous tailoring, every Zinora piece tells a story of heritage, quality, and confidence. We dress men, women, and children in outfits that make them feel seen, celebrated, and empowered.",
};

export function getDefaultStoreContent(): StoreContent {
  return {
    heroSlides: DEFAULT_HERO_SLIDES,
    collections: DEFAULT_COLLECTIONS,
    about: DEFAULT_ABOUT,
    products: PRODUCTS,
    gallery: GALLERY_ITEMS.map((item, idx) => ({
      id: `gallery-${idx + 1}`,
      ...item,
    })),
  };
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store-content.json");

function normalizeContent(
  parsed: Partial<StoreContent>,
  defaults: StoreContent
): StoreContent {
  return {
    heroSlides:
      Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
        ? parsed.heroSlides
        : defaults.heroSlides,
    collections:
      Array.isArray(parsed.collections) && parsed.collections.length > 0
        ? parsed.collections
        : defaults.collections,
    about: parsed.about
      ? { ...defaults.about, ...parsed.about }
      : defaults.about,
    products: Array.isArray(parsed.products)
      ? parsed.products
      : defaults.products,
    gallery: Array.isArray(parsed.gallery)
      ? parsed.gallery
      : defaults.gallery,
  };
}

export async function getStoreContent(opts?: {
  strict?: boolean;
}): Promise<StoreContent> {
  const defaults = getDefaultStoreContent();

  if (isSupabaseConfigured()) {
    try {
      const rows = await sbSelect<{ value: Partial<StoreContent> }>(
        "zinora_store_state",
        "key=eq.content&select=value"
      );
      if (rows[0]?.value) {
        return normalizeContent(rows[0].value, defaults);
      }
      return defaults;
    } catch (err) {
      if (opts?.strict) throw err;
      return defaults;
    }
  }

  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreContent>;
    return normalizeContent(parsed, defaults);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (opts?.strict && code && code !== "ENOENT") {
      throw err;
    }
    return defaults;
  }
}

export const getCachedStoreContent = cache(() => getStoreContent());

export async function saveStoreContent(content: StoreContent): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbUpsert("zinora_store_state", {
      key: "content",
      value: content,
      updated_at: new Date().toISOString(),
    });
    return;
  }
  if (process.env.VERCEL === "1") {
    throw new Error(
      "Persistent writes on Vercel require SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables."
    );
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(content, null, 2), "utf-8");
  await fs.rename(tmpFile, DATA_FILE);
}

export async function decrementCatalogStock(
  items: { slug: string; quantity: number }[]
): Promise<boolean> {
  if (items.length === 0) return false;
  const content = await getStoreContent({ strict: true });

  let stockUpdated = false;
  const updatedProducts = content.products.map((prod) => {
    const orderedQty = items
      .filter((i) => i.slug === prod.slug)
      .reduce((s, i) => s + i.quantity, 0);
    if (orderedQty > 0 && typeof prod.stockCount === "number") {
      stockUpdated = true;
      const nextStock = Math.max(0, prod.stockCount - orderedQty);
      return {
        ...prod,
        stockCount: nextStock,
        inStock: nextStock > 0,
      };
    }
    return prod;
  });

  if (stockUpdated) {
    await saveStoreContent({ ...content, products: updatedProducts });
  }
  return stockUpdated;
}

export async function resetStoreContent(): Promise<StoreContent> {
  const defaults = getDefaultStoreContent();
  await saveStoreContent(defaults);
  return defaults;
}

export interface MediaAsset {
  url: string;
  name: string;
  source: "uploaded" | "default";
}

const IMAGE_EXT = /\.(jpg|jpeg|png|webp|avif|ico)$/i;

export async function getMediaAssets(): Promise<MediaAsset[]> {
  const assets: MediaAsset[] = [];

  if (isSupabaseConfigured()) {
    const cloudAssets = await sbListStorageImages();
    assets.push(...cloudAssets);
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  try {
    const files = await fs.readdir(uploadsDir);
    assets.push(
      ...files
        .filter((f) => IMAGE_EXT.test(f))
        .sort()
        .reverse()
        .map((name) => ({
          url: `/uploads/${name}`,
          name,
          source: "uploaded" as const,
        }))
    );
  } catch {
    // uploads folder may not exist yet
  }

  const imagesDir = path.join(process.cwd(), "public", "images");
  try {
    const files = await fs.readdir(imagesDir);
    assets.push(
      ...files
        .filter((f) => IMAGE_EXT.test(f))
        .sort()
        .map((name) => ({
          url: `/images/${name}`,
          name,
          source: "default" as const,
        }))
    );
  } catch {
    // ignore
  }

  return assets;
}
