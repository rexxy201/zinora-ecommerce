import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  isAdminAuthenticated,
  isUsingDefaultPasscode,
  isUsingDefaultSessionSecret,
} from "@/lib/admin-auth";
import { getMediaAssets, getStoreContent } from "@/lib/content-store";
import { isEmailConfigured } from "@/lib/email";
import { getOpsData } from "@/lib/ops-store";
import { getPaystackMode } from "@/lib/paystack";
import { isSupabaseConfigured } from "@/lib/supabase";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio Dashboard",
  description:
    "Manage Zinora Fits orders, KPIs, hero slider, creations inventory, client inbox, and store settings.",
  robots: {
    index: false,
    follow: false,
  },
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

  const integrations = {
    supabase: isSupabaseConfigured(),
    paystackMode: getPaystackMode(),
    email: isEmailConfigured(),
    customPasscode: !isUsingDefaultPasscode(),
    customSessionSecret: !isUsingDefaultSessionSecret(),
  };

  return (
    <AdminClient
      initialContent={content}
      initialMedia={media}
      initialOps={opsData}
      integrations={integrations}
    />
  );
}
