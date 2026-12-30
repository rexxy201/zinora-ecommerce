import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  isAdminAuthenticated,
  isDeployedProduction,
  isUsingDefaultPasscode,
} from "@/lib/admin-auth";
import LoginClient from "./LoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  description:
    "Sign in with your atelier passcode to manage Zinora Fits.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  return (
    <LoginClient
      showDefaultHint={isUsingDefaultPasscode() && !isDeployedProduction()}
    />
  );
}
