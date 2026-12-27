import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/ops-store";
import TrackOrderClient from "./TrackOrderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check live tailoring and dispatch progress for your Zinora Fits order.",
};

export default async function TrackOrderPage({
  searchParams,
}: PageProps<"/track">) {
  const [params, settings] = await Promise.all([
    searchParams,
    getStoreSettings(),
  ]);
  const initialOrderId =
    typeof params.order === "string" ? params.order.trim() : "";

  return (
    <TrackOrderClient
      initialOrderId={initialOrderId}
      whatsappNumber={settings.business.whatsappNumber}
      brandEmail={settings.business.brandEmail}
    />
  );
}
