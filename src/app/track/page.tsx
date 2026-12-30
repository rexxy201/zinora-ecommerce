import type { Metadata } from "next";
import { getCachedStoreSettings } from "@/lib/ops-store";
import { buildBreadcrumbJsonLd, safeJsonLd } from "@/lib/seo";
import TrackOrderClient from "./TrackOrderClient";

export const dynamic = "force-dynamic";

const trackTitle = "Track Your Order";
const trackDescription =
  "Check live tailoring and dispatch progress for your Zinora Fits order across Lagos, Nigeria, the UK, and worldwide DHL Express.";

export async function generateMetadata({
  searchParams,
}: PageProps<"/track">): Promise<Metadata> {
  const params = await searchParams;
  const hasOrderParam =
    typeof params.order === "string" && params.order.trim().length > 0;

  return {
    title: trackTitle,
    description: trackDescription,
    alternates: {
      canonical: "/track",
    },
    openGraph: {
      url: "/track",
      title: `${trackTitle} | Zinora Fits`,
      description: trackDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: `${trackTitle} | Zinora Fits`,
      description: trackDescription,
    },
    ...(hasOrderParam ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function TrackOrderPage({
  searchParams,
}: PageProps<"/track">) {
  const [params, settings] = await Promise.all([
    searchParams,
    getCachedStoreSettings(),
  ]);
  const initialOrderId =
    typeof params.order === "string" ? params.order.trim() : "";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Track Your Order", path: "/track" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <TrackOrderClient
        initialOrderId={initialOrderId}
        whatsappNumber={settings.business.whatsappNumber}
        brandEmail={settings.business.brandEmail}
      />
    </>
  );
}
