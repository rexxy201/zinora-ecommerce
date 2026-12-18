"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import QuickAddSheet from "@/components/QuickAddSheet";
import MiniCart from "@/components/MiniCart";
import WhatsAppButton from "@/components/WhatsAppButton";
import PwaManager from "@/components/PwaManager";
import Toast from "@/components/Toast";

export default function StorefrontShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return (
      <div data-admin-shell="true">
        {children}
        <PwaManager />
        <Toast />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <MobileBottomNav />
      <QuickAddSheet />
      <MiniCart />
      <WhatsAppButton />
      <PwaManager />
      <Toast />
    </>
  );
}
