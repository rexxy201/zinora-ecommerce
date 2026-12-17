export type Category = "men" | "women" | "children";

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Product {
  slug: string;
  sku: string;
  name: string;
  category: Category;
  subtitle: string;
  /** Base price in Nigerian Naira (NGN) */
  priceNGN: number;
  compareAtPriceNGN?: number;
  image: string;
  gallery: string[];
  colors: ColorOption[];
  sizes: string[];
  badge?: "New" | "Bestseller" | "Limited";
  featured?: boolean;
  stockCount?: number;
  inStock?: boolean;
  description: string;
  fabricAndCare: string;
  deliveryInfo: string;
}

export const PRODUCTS: Product[] = [
  {
    slug: "eko-gold-senator-kaftan",
    sku: "ZNR-M-001",
    name: "Eko Gold Senator Kaftan",
    category: "men",
    subtitle: "Tailored Espresso Cotton-Cashmere Blend",
    priceNGN: 85000,
    image: "/images/men-kaftan.jpg",
    gallery: ["/images/men-kaftan.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Deep Espresso", hex: "#3b2316" },
      { name: "Midnight Charcoal", hex: "#1c1c1e" },
      { name: "Warm Sand", hex: "#c7b299" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "Bestseller",
    featured: true,
    description:
      "Precision-tailored in our Lagos atelier, the Eko Gold Senator Kaftan pairs breathable cotton-cashmere suiting with geometric gold-thread chest and cuff embroidery. Designed for effortless transitions from executive dinners to weekend celebrations.",
    fabricAndCare:
      "70% Long-Staple Cotton, 30% Cashmere-Touch Viscose. Dry clean only. Steam on low heat inside out to preserve metallic threadwork.",
    deliveryInfo:
      "Lagos same-day & next-day courier available. Nationwide Nigeria delivery in 2–4 business days. International DHL Express in 4–7 business days.",
  },
  {
    slug: "zaria-champagne-silk-gown",
    sku: "ZNR-W-001",
    name: "Zaria Champagne Silk Gown",
    category: "women",
    subtitle: "Halter Heritage Weave Maxi Dress",
    priceNGN: 125000,
    image: "/images/women-dress.jpg",
    gallery: ["/images/women-dress.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Champagne Gold", hex: "#c9a875" },
      { name: "Bronze Dusk", hex: "#7c4f2b" },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "New",
    featured: true,
    description:
      "Cut from luminous woven jacquard silk with a sculpted halter neckline and sweeping bronze-lined overskirt. The Zaria Gown moves like liquid gold while honoring traditional West African geometric motifs.",
    fabricAndCare:
      "100% Silk-Jacquard Blend with satin lining. Specialist dry clean only. Store on a padded hanger.",
    deliveryInfo:
      "Lagos same-day & next-day courier available. Complimentary garment bag included with every evening piece.",
  },
  {
    slug: "royal-ivory-short-agbada",
    sku: "ZNR-M-002",
    name: "Royal Ivory Short-Sleeve Tunic Set",
    category: "men",
    subtitle: "Crisp Cotton Twill with Gold Embroidery",
    priceNGN: 92000,
    compareAtPriceNGN: 110000,
    image: "/images/men-agbada.jpg",
    gallery: ["/images/men-agbada.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Royal Ivory", hex: "#f2eadc" },
      { name: "Obsidian Black", hex: "#141414" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "Limited",
    featured: true,
    description:
      "A contemporary warm-weather silhouette inspired by classic ceremonial dress. Features a mandarin collar, intricate metallic gold lattice embroidery, and slim-tapered trousers tailored for a sharp drape.",
    fabricAndCare:
      "100% Combed Egyptian Cotton Twill. Dry clean recommended or gentle cold hand wash.",
    deliveryInfo:
      "Ships within 24 hours from Lagos. Free Lagos delivery on orders over ₦100,000.",
  },
  {
    slug: "ife-adire-tailored-suit",
    sku: "ZNR-W-002",
    name: "Ife Adire Tailored Two-Piece",
    category: "women",
    subtitle: "Hand-Dyed Silk Blazer & Wide-Leg Trousers",
    priceNGN: 115000,
    image: "/images/women-adire.jpg",
    gallery: ["/images/women-adire.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Terracotta Espresso", hex: "#6f3c26" },
      { name: "Indigo Gold", hex: "#233659" },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "Bestseller",
    featured: true,
    description:
      "Artisanal Ogun-inspired adire patterns reimagined in a sharply structured single-breasted blazer and flowing wide-leg trousers. Wear together for unmistakable presence or style each piece separately.",
    fabricAndCare:
      "85% Mulberry Silk, 15% Linen. Dry clean only to protect natural resist-dye pigments.",
    deliveryInfo:
      "Lagos 24–48h delivery. International shipping available with duties calculated at checkout.",
  },
  {
    slug: "little-royals-celebration-set",
    sku: "ZNR-C-001",
    name: "Little Royals Celebration Set",
    category: "children",
    subtitle: "Cream Cotton & Gold Embroidered Heritage Wear",
    priceNGN: 48000,
    image: "/images/children-set.jpg",
    gallery: ["/images/children-set.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Warm Cream & Gold", hex: "#efe3c8" },
      { name: "Soft Ivory", hex: "#f7f3eb" },
    ],
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"],
    badge: "New",
    featured: true,
    description:
      "Soft, breathable luxury crafted for the next generation. Available in both our miniature embroidered agbada three-piece (with matching fila cap) and puff-sleeve celebratory gown — lined in gentle 100% organic cotton for all-day play.",
    fabricAndCare:
      "100% Breathable Organic Cotton with soft interior lining. Cold gentle wash or dry clean.",
    deliveryInfo:
      "Ships in 1–2 business days. Easy 14-day size exchanges for growing kids.",
  },
  {
    slug: "oba-emerald-silk-boubou",
    sku: "ZNR-W-003",
    name: "Oba Emerald Silk Boubou",
    category: "women",
    subtitle: "Regal Gold-Embroidered Kaftan Gown",
    priceNGN: 145000,
    image: "/images/women-boubou.jpg",
    gallery: ["/images/women-boubou.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Royal Emerald", hex: "#0f4c3a" },
      { name: "Deep Burgundy", hex: "#5a1827" },
    ],
    sizes: ["XS/S", "M/L", "XL/XXL", "One Size"],
    badge: "Limited",
    featured: true,
    description:
      "An heirloom-worthy floor-length boubou cut from rich emerald silk-satin and adorned with hand-guided gold medallions. Generously draped sleeves create commanding elegance for owambe celebrations and formal evenings.",
    fabricAndCare:
      "100% Heavyweight Silk-Satin. Specialist dry clean only.",
    deliveryInfo:
      "Includes complimentary Zinora keepsake garment box. Ships worldwide via DHL Express.",
  },
  {
    slug: "lekki-charcoal-linen-set",
    sku: "ZNR-M-003",
    name: "Lekki Charcoal Linen Overshirt Set",
    category: "men",
    subtitle: "Relaxed Resort Suiting with Bronze Trim",
    priceNGN: 72000,
    image: "/images/men-linen.jpg",
    gallery: ["/images/men-linen.jpg", "/images/atelier-craft.jpg"],
    colors: [
      { name: "Charcoal Bronze", hex: "#262523" },
      { name: "Olive Stone", hex: "#545546" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "New",
    description:
      "Effortless coastal luxury tailored from airy, stone-washed linen. Finished with contrast bronze topstitching along the placket, cuffs, and relaxed straight-leg trousers.",
    fabricAndCare:
      "100% Premium European-Milled Linen. Cold gentle wash, line dry in shade, warm steam.",
    deliveryInfo:
      "Ready to ship from Lagos within 24 hours.",
  },
  {
    slug: "junior-heritage-kaftan-duo",
    sku: "ZNR-C-002",
    name: "Junior Heritage Kaftan",
    category: "children",
    subtitle: "Everyday Luxury Tunic & Trouser Set",
    priceNGN: 38000,
    compareAtPriceNGN: 45000,
    image: "/images/children-set.jpg",
    gallery: ["/images/children-set.jpg"],
    colors: [
      { name: "Cream Gold", hex: "#efe3c8" },
      { name: "Espresso", hex: "#3b2316" },
    ],
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"],
    description:
      "Designed for family portraits, Sunday outings, and milestone birthdays. Lightweight cotton-linen fabric keeps kids cool while subtle gold stitching echoes our adult collections.",
    fabricAndCare:
      "80% Cotton, 20% Linen. Machine wash cold on delicate cycle.",
    deliveryInfo:
      "Nationwide delivery in 2–4 business days. Easy 14-day size exchanges.",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const GALLERY_ITEMS = [
  {
    src: "/images/women-boubou.jpg",
    title: "Oba Emerald Silk Boubou",
    caption: "Evening Heritage — Women's Collection",
    slug: "oba-emerald-silk-boubou",
  },
  {
    src: "/images/men-kaftan.jpg",
    title: "Eko Gold Senator Kaftan",
    caption: "Modern Tailoring — Men's Collection",
    slug: "eko-gold-senator-kaftan",
  },
  {
    src: "/images/women-dress.jpg",
    title: "Zaria Champagne Silk Gown",
    caption: "Luminous Silhouettes — Women's Collection",
    slug: "zaria-champagne-silk-gown",
  },
  {
    src: "/images/children-set.jpg",
    title: "Little Royals Celebration Set",
    caption: "Next Generation — Children's Collection",
    slug: "little-royals-celebration-set",
  },
  {
    src: "/images/men-agbada.jpg",
    title: "Royal Ivory Tunic Set",
    caption: "Refined Ceremonial — Men's Collection",
    slug: "royal-ivory-short-agbada",
  },
  {
    src: "/images/women-adire.jpg",
    title: "Ife Adire Tailored Two-Piece",
    caption: "Artisanal Dyeing — Women's Collection",
    slug: "ife-adire-tailored-suit",
  },
  {
    src: "/images/men-linen.jpg",
    title: "Lekki Charcoal Linen Set",
    caption: "Coastal Resort — Men's Collection",
    slug: "lekki-charcoal-linen-set",
  },
  {
    src: "/images/atelier-craft.jpg",
    title: "Lagos Atelier Craftsmanship",
    caption: "Hand-guided gold threadwork & woven textiles",
    slug: "eko-gold-senator-kaftan",
  },
];
