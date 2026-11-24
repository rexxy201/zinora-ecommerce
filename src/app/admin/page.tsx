import type { Metadata } from "next";
import { getMediaAssets, getStoreContent } from "@/lib/content-store";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio",
  description:
    "Manage Zinora Fits collections, creations, lookbook gallery, and media uploads.",
};

export default async function AdminPage() {
  const [content, media] = await Promise.all([
    getStoreContent(),
    getMediaAssets(),
  ]);
  return <AdminClient initialContent={content} initialMedia={media} />;
}
