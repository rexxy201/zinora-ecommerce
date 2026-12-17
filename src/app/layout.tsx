import type { Metadata, Viewport } from "next";
import { Marcellus, Jost } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MiniCart from "@/components/MiniCart";
import MobileBottomNav from "@/components/MobileBottomNav";
import QuickAddSheet from "@/components/QuickAddSheet";
import PwaManager from "@/components/PwaManager";
import Toast from "@/components/Toast";

const marcellus = Marcellus({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const jost = Jost({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#6d28d9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "Zinora Fits — Affordable Luxury African Fashion",
    template: "%s | Zinora Fits",
  },
  description:
    "Elevated African fashion for men, women, and children. Handcrafted in Lagos, Nigeria — where heritage meets modern elegance.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Zinora Fits",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${marcellus.variable} ${jost.variable}`}>
      <body>
        <StoreProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <MobileBottomNav />
          <QuickAddSheet />
          <MiniCart />
          <PwaManager />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
