import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getMediaAssets, getStoreContent } from "@/lib/content-store";
import { getOpsData } from "@/lib/ops-store";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio Dashboard",
  description:
    "Manage Zinora Fits orders, KPIs, hero slider, creations inventory, client inbox, and store settings.",
};

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login");
  }

  const [content, media, opsData] = await Promise.all([
    getStoreContent(),
    getMediaAssets(),
    getOpsData(),
  ]);

  return (
    <AdminClient
      initialContent={content}
      initialMedia={media}
      initialOps={opsData}
    />
  );
}
