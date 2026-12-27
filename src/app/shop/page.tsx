import type { Metadata } from "next";
import type { Category } from "@/data/products";
import { getStoreContent } from "@/lib/content-store";
import ShopClient, { type ShopFilterTab } from "./ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Collections",
  description:
    "Explore handcrafted African tailoring for Men, Women & Children from Zinora Fits, Lagos.",
};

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

  const content = await getStoreContent();

  return (
    <ShopClient
      key={`${initialTab}-${rawQuery}`}
      products={content.products}
      initialTab={initialTab}
      initialQuery={rawQuery}
    />
  );
}
