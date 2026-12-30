import type { MetadataRoute } from "next";
import { getStoreContent } from "@/lib/content-store";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const content = await getStoreContent();
  const now = new Date();

  const homeImages = Array.from(
    new Set(
      [
        ...content.heroSlides.map((s) => s.image),
        ...content.gallery.map((g) => g.src),
      ].filter(Boolean)
    )
  ).map(toAbsoluteUrl);

  const categoryRoutes: MetadataRoute.Sitemap = (
    ["men", "women", "children"] as const
  ).map((cat) => {
    const col = content.collections.find((c) => c.id === cat);
    return {
      url: `${siteUrl}/shop?category=${cat}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
      ...(col?.image ? { images: [toAbsoluteUrl(col.image)] } : {}),
    };
  });

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
      ...(homeImages.length > 0 ? { images: homeImages } : {}),
    },
    {
      url: `${siteUrl}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...categoryRoutes,
    {
      url: `${siteUrl}/policies`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteUrl}/track`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = content.products.map((p) => {
    const images = Array.from(
      new Set([p.image, ...(p.gallery || [])].filter(Boolean))
    ).map(toAbsoluteUrl);
    return {
      url: `${siteUrl}/products/${encodeURIComponent(p.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
      ...(images.length > 0 ? { images } : {}),
    };
  });

  return [...staticRoutes, ...productRoutes];
}
