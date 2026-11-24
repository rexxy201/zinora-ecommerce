import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MiniCart from "@/components/MiniCart";
import Toast from "@/components/Toast";

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Zinora Fits — Affordable Luxury African Fashion",
    template: "%s | Zinora Fits",
  },
  description:
    "Elevated African fashion for men, women, and children. Handcrafted in Lagos, Nigeria — where heritage meets modern elegance.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <StoreProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <MiniCart />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
