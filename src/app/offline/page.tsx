import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline Mode",
  description: "Browse cached Zinora Fits collections and lookbook offline.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfflinePage() {
  return (
    <div
      style={{
        minHeight: "75vh",
        padding: "120px 24px 80px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--surface)",
      }}
    >
      <div
        style={{
          maxWidth: "460px",
          width: "100%",
          textAlign: "center",
          background: "var(--white)",
          border: "1px solid var(--border)",
          borderRadius: "0",
          padding: "40px 28px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div className="accent-line" style={{ marginBottom: 0 }} />
        <h1 style={{ fontSize: "28px", color: "var(--ink)" }}>
          You&apos;re Offline
        </h1>
        <p style={{ fontSize: "14px", color: "var(--muted)", lineHeight: 1.7 }}>
          Your connection is currently unavailable, but your cached Zinora Fits
          home page, collections, lookbook photos, and shopping bag are still
          ready to browse.
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "center",
            width: "100%",
            marginTop: "6px",
          }}
        >
          <Link href="/" className="btn btn-primary" style={{ flex: 1 }}>
            Home
          </Link>
          <Link href="/shop" className="btn btn-outline-dark" style={{ flex: 1 }}>
            Cached Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
