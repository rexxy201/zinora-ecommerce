import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStoreContent } from "@/lib/content-store";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const [{ slug }, content] = await Promise.all([params, getStoreContent()]);
  const product = content.products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Piece Not Found" };
  }
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  const [{ slug }, content] = await Promise.all([params, getStoreContent()]);
  const product = content.products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const related = content.products
    .filter((p) => p.slug !== product.slug)
    .slice(0, 4);

  return <ProductDetailClient product={product} related={related} />;
}
