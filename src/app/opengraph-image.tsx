import { renderZinoraOgImage } from "@/lib/og-card";

export const alt =
  "Zinora Fits — Luxury African Fashion & Lagos Bespoke Tailoring";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderZinoraOgImage();
}
