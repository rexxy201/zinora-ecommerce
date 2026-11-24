import type { Metadata } from "next";
import { getStoreContent } from "@/lib/content-store";
import ShopClient from "./ShopClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Collection",
  description:
    "Browse Zinora Fits luxury African fashion for men, women, and children. Tailored in Lagos with worldwide delivery.",
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const [params, content] = await Promise.all([
    searchParams,
    getStoreContent(),
  ]);
  const initialCategory =
    typeof params.category === "string" ? params.category : undefined;

  return (
    <ShopClient products={content.products} initialCategory={initialCategory} />
  );
}
