/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

export async function renderZinoraOgImage(): Promise<ImageResponse> {
  const imagePath = path.join(
    process.cwd(),
    "public",
    "images",
    "women-boubou.jpg"
  );
  const imageBuffer = await readFile(imagePath);
  const imageSrc = `data:image/jpeg;base64,${imageBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          backgroundColor: "#f7f5fb",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Left editorial panel */}
        <div
          style={{
            width: "62%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 60px",
            backgroundColor: "#f7f5fb",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                width: "64px",
                height: "4px",
                backgroundColor: "#6d28d9",
                marginBottom: "24px",
                display: "flex",
              }}
            />
            <div
              style={{
                fontSize: "16px",
                letterSpacing: "0.24em",
                color: "#6d28d9",
                fontWeight: 600,
                fontFamily: "sans-serif",
                marginBottom: "20px",
                display: "flex",
              }}
            >
              LAGOS ATELIER • EST. 2024
            </div>
            <div
              style={{
                fontSize: "64px",
                letterSpacing: "0.08em",
                color: "#111111",
                fontWeight: 400,
                lineHeight: 1.05,
                marginBottom: "22px",
                display: "flex",
              }}
            >
              ZINORA FITS
            </div>
            <div
              style={{
                fontSize: "30px",
                color: "#221e2b",
                lineHeight: 1.28,
                fontWeight: 400,
                maxWidth: "560px",
                display: "flex",
              }}
            >
              Luxury African Fashion &amp; Nigerian Bespoke Tailoring
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              borderTop: "1px solid #dfd8ec",
              paddingTop: "22px",
            }}
          >
            <div
              style={{
                fontSize: "19px",
                color: "#574f66",
                fontFamily: "sans-serif",
                marginBottom: "8px",
                display: "flex",
              }}
            >
              Men • Women • Children — Worldwide DHL Express
            </div>
            <div
              style={{
                fontSize: "18px",
                color: "#6d28d9",
                fontFamily: "sans-serif",
                fontWeight: 600,
                letterSpacing: "0.08em",
                display: "flex",
              }}
            >
              zinorafits.com
            </div>
          </div>
        </div>

        {/* Right portrait panel */}
        <div
          style={{
            width: "38%",
            height: "100%",
            display: "flex",
            position: "relative",
            backgroundColor: "#221e2b",
          }}
        >
          <img
            src={imageSrc}
            alt="Zinora Fits Editorial"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
