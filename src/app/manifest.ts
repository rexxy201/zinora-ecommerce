import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zinora Fits — Affordable Luxury Fashion",
    short_name: "Zinora Fits",
    description:
      "Elevated African fashion for men, women, and children crafted in Lagos, Nigeria. Browse collections and lookbook even on low connectivity.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f3f6",
    theme_color: "#6d28d9",
    categories: ["shopping", "lifestyle", "fashion"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
