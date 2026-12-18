import type { Metadata, Viewport } from "next";
import { Marcellus, Jost } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import StorefrontShell from "@/components/StorefrontShell";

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

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://zinorafits.com"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Zinora Fits — Affordable Luxury African Fashion",
    template: "%s | Zinora Fits",
  },
  description:
    "Elevated African fashion for men, women, and children. Handcrafted in Lagos, Nigeria — where heritage meets modern elegance.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    siteName: "Zinora Fits",
    title: "Zinora Fits — Affordable Luxury African Fashion",
    description:
      "Contemporary Nigerian tailoring, silk boubous, senator kaftans, and children's heritage wear handcrafted in Lagos.",
    images: [{ url: "/images/women-boubou.jpg", alt: "Zinora Fits Editorial" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zinora Fits — Lagos Bespoke Tailoring",
    description:
      "Elevated African fashion for men, women, and children handcrafted in Lagos, Nigeria.",
    images: ["/images/women-boubou.jpg"],
  },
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
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
