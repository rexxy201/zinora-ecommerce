import type { Metadata } from "next";
import type { Category } from "@/data/products";
import { getCachedStoreContent } from "@/lib/content-store";
import {
  buildBreadcrumbJsonLd,
  buildCollectionItemListJsonLd,
  getCategorySeo,
  safeJsonLd,
  toAbsoluteUrl,
} from "@/lib/seo";
import ShopClient, { type ShopFilterTab } from "./ShopClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: PageProps<"/shop">): Promise<Metadata> {
  const params = await searchParams;
  const rawCat = typeof params.category === "string" ? params.category : "";
  const rawQuery = typeof params.q === "string" ? params.q.trim() : "";
  const isSaved = params.saved === "1";

  if (isSaved) {
    return {
      title: "Saved Wishlist",
      description: "Review your saved Zinora Fits garments and bespoke pieces.",
      alternates: { canonical: "/shop" },
      robots: { index: false, follow: true },
    };
  }

  if (rawQuery) {
    return {
      title: `Search results for "${rawQuery}"`,
      description: `Browse Zinora Fits creations matching "${rawQuery}".`,
      alternates: { canonical: "/shop" },
      robots: { index: false, follow: true },
    };
  }

  const validCategory =
    rawCat === "men" || rawCat === "women" || rawCat === "children"
      ? rawCat
      : undefined;
  const seo = getCategorySeo(validCategory);
  const content = validCategory ? await getCachedStoreContent() : null;
  const collectionImg = validCategory
    ? content?.collections.find((c) => c.id === validCategory)?.image
    : undefined;

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: seo.canonical,
    },
    openGraph: {
      type: "website",
      url: seo.canonical,
      siteName: "Zinora Fits",
      title: `${seo.title} | Zinora Fits`,
      description: seo.description,
      ...(collectionImg
        ? {
            images: [
              {
                url: toAbsoluteUrl(collectionImg),
                alt: `${seo.heading} — Zinora Fits`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.title} | Zinora Fits`,
      description: seo.description,
      ...(collectionImg ? { images: [toAbsoluteUrl(collectionImg)] } : {}),
    },
  };
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const params = await searchParams;
  const rawCat = typeof params.category === "string" ? params.category : "";
  const rawQuery = typeof params.q === "string" ? params.q.trim() : "";
  const isSaved = params.saved === "1";

  let initialTab: ShopFilterTab = "all";
  if (isSaved) {
    initialTab = "saved";
  } else if (rawCat === "men" || rawCat === "women" || rawCat === "children") {
    initialTab = rawCat as Category;
  }

  const content = await getCachedStoreContent();
  const isIndexable = !isSaved && !rawQuery;
  const validCategory =
    initialTab === "men" || initialTab === "women" || initialTab === "children"
      ? initialTab
      : undefined;
  const seo = getCategorySeo(validCategory);

  const schemaProducts = validCategory
    ? content.products.filter((p) => p.category === validCategory)
    : content.products;

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    ...(validCategory
      ? [{ name: seo.heading, path: seo.canonical }]
      : []),
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbItems);
  const collectionJsonLd = isIndexable
    ? buildCollectionItemListJsonLd({
        title: seo.title,
        description: seo.description,
        path: seo.canonical,
        products: schemaProducts,
      })
    : null;

  return (
    <>
      {collectionJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionJsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <ShopClient
        key={`${initialTab}-${rawQuery}`}
        products={content.products}
        initialTab={initialTab}
        initialQuery={rawQuery}
      />
    </>
  );
}
