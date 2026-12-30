import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Bag & Checkout",
  description:
    "Review your Zinora Fits bag and complete checkout with express Lagos and worldwide DHL delivery.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartLayout({ children }: LayoutProps<"/cart">) {
  return children;
}
