import type { Metadata, Viewport } from "next";
import { Marcellus, Jost } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import StorefrontShell from "@/components/StorefrontShell";
import { getSiteUrl } from "@/lib/seo";

const marcellus = Marcellus({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const jost = Jost({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#6d28d9",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const siteUrl = getSiteUrl();
const googleVerification = (
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || ""
).trim();

const defaultTitle =
  "Zinora Fits — Luxury African Fashion & Nigerian Tailoring | Lagos";
const defaultDescription =
  "Shop handcrafted African fashion for men, women, and children from Zinora Fits, Lagos. Bespoke Nigerian senator kaftans, silk boubous, adire two-pieces & celebration wear with worldwide DHL Express delivery.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s | Zinora Fits",
  },
  description: defaultDescription,
  applicationName: "Zinora Fits",
  authors: [{ name: "Zinora Fits Atelier", url: siteUrl }],
  creator: "Zinora Fits",
  publisher: "Zinora Fits",
  category: "Fashion & Apparel",
  keywords: [
    "Zinora Fits",
    "ZinoraFits",
    "African fashion Lagos",
    "Nigerian luxury fashion",
    "bespoke senator kaftan Lagos",
    "silk boubou Nigeria",
    "adire tailored suit",
    "Nigerian tailoring Victoria Island",
    "African couture UK USA delivery",
    "aso-ebi bespoke Lagos",
    "children African celebration wear",
    "short agbada set Nigeria",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: {
    telephone: false,
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Zinora Fits",
    locale: "en_NG",
    alternateLocale: ["en_GB", "en_US"],
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Zinora Fits",
  },
  icons: {
    icon: [
      { url: "/site-icon" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/site-icon",
    apple: [
      { url: "/site-icon" },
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
    <html
      lang="en"
      className={`${marcellus.variable} ${jost.variable}`}
      suppressHydrationWarning
    >
      <body>
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
