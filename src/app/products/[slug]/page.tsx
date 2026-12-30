import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedStoreContent } from "@/lib/content-store";
import { getCachedStoreSettings } from "@/lib/ops-store";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  getCategorySeo,
  safeJsonLd,
  toAbsoluteUrl,
  truncateMetaDescription,
} from "@/lib/seo";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const [{ slug }, content] = await Promise.all([
    params,
    getCachedStoreContent(),
  ]);
  const product = content.products.find((p) => p.slug === slug);
  if (!product) {
    return {
      title: "Piece Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonical = `/products/${encodeURIComponent(product.slug)}`;
  const description = truncateMetaDescription(product.description, 160);
  const images = Array.from(
    new Set([product.image, ...(product.gallery || [])].filter(Boolean))
  ).map((img) => ({
    url: toAbsoluteUrl(img),
    alt: `${product.name} — ${product.subtitle}`,
  }));
  const availability =
    product.inStock === false || product.stockCount === 0
      ? "out of stock"
      : "in stock";

  return {
    title: `${product.name} — ${product.subtitle}`,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "Zinora Fits",
      title: `${product.name} | Zinora Fits`,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Zinora Fits`,
      description,
      images: [toAbsoluteUrl(product.image)],
    },
    other: {
      "product:price:amount": String(product.priceNGN),
      "product:price:currency": "NGN",
      "product:availability": availability,
      "product:retailer_item_id": product.sku,
      "product:brand": "Zinora Fits",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  const [{ slug }, content, settings] = await Promise.all([
    params,
    getCachedStoreContent(),
    getCachedStoreSettings(),
  ]);
  const product = content.products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const sameCategory = content.products.filter(
    (p) => p.slug !== product.slug && p.category === product.category
  );
  const otherCategory = content.products.filter(
    (p) => p.slug !== product.slug && p.category !== product.category
  );
  const related = [...sameCategory, ...otherCategory].slice(0, 4);

  const categorySeo = getCategorySeo(product.category);
  const productJsonLd = buildProductJsonLd(product, settings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: categorySeo.heading, path: categorySeo.canonical },
    {
      name: product.name,
      path: `/products/${encodeURIComponent(product.slug)}`,
    },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}
