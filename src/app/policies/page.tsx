import type { Metadata } from "next";
import Link from "next/link";
import { getCachedStoreSettings } from "@/lib/ops-store";
import {
  buildBreadcrumbJsonLd,
  buildPoliciesFaqJsonLd,
  safeJsonLd,
} from "@/lib/seo";
import PoliciesPriceSpan from "./PoliciesPriceSpan";
import styles from "./policies.module.css";

export const dynamic = "force-dynamic";

const policiesTitle = "Shipping, Returns & House Policies";
const policiesDescription =
  "Delivery timelines across Lagos, UK & USA via DHL Express, 14-day complimentary alterations guarantee, privacy notice, and client terms for Zinora Fits.";

export const metadata: Metadata = {
  title: policiesTitle,
  description: policiesDescription,
  alternates: {
    canonical: "/policies",
  },
  openGraph: {
    url: "/policies",
    title: `${policiesTitle} | Zinora Fits`,
    description: policiesDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: `${policiesTitle} | Zinora Fits`,
    description: policiesDescription,
  },
};

export default async function PoliciesPage() {
  const settings = await getCachedStoreSettings();
  const { business } = settings;
  const faqJsonLd = buildPoliciesFaqJsonLd(settings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shipping & Policies", path: "/policies" },
  ]);

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <div className={styles.banner}>
        <div className="container">
          <div className="accent-line" />
          <span className={styles.eyebrow}>Client Care &amp; House Terms</span>
          <h1>Shipping, Alterations &amp; Privacy</h1>
          <p className={styles.subtitle}>
            Transparent delivery timelines, complimentary tailoring adjustments,
            and international courier standards across Nigeria, the UK, and
            worldwide.
          </p>

          <nav className={styles.anchors} aria-label="Policy Sections">
            <a href="#shipping">Shipping &amp; Dispatch</a>
            <a href="#returns">Exchanges &amp; Alterations</a>
            <a href="#privacy">Privacy Notice</a>
            <a href="#terms">Terms of Service</a>
          </nav>
        </div>
      </div>

      <div className="container">
        <div className={styles.sections}>
          <section id="shipping" className={styles.card}>
            <h2>01. Shipping &amp; Worldwide Express</h2>
            <p>
              Orders within Lagos qualify for complimentary courier delivery on
              purchases above{" "}
              <PoliciesPriceSpan amountNGN={settings.freeShippingThresholdNGN} />{" "}
              (otherwise a flat fee of{" "}
              <PoliciesPriceSpan amountNGN={settings.flatShippingNGN} />).
            </p>
            <p>
              Ready-to-wear orders dispatch same or next business day. Bespoke
              or custom-hemmed pieces require 2–4 atelier days before handoff.
              International deliveries to the United Kingdom, Europe, and North
              America arrive via tracked DHL Express in 3–7 business days.
            </p>
          </section>

          <section id="returns" className={styles.card}>
            <h2>02. 14-Day Exchanges &amp; Tailoring Adjustments</h2>
            <p>
              Every Zinora piece undergoes studio inspection before dispatch. If
              your garment requires a sleeve, waist, or length refinement within
              14 days of delivery, our Victoria Island atelier provides
              complimentary alterations or size exchanges on unworn items with
              original tags.
            </p>
          </section>

          <section id="privacy" className={styles.card}>
            <h2>03. Privacy &amp; Measurement Security</h2>
            <p>
              Client shipping details, contact numbers, and bespoke tailoring
              notes submitted at checkout are used strictly to fulfill your
              order and send delivery notifications. Payment card processing is
              handled securely through encrypted Paystack checkout sessions.
            </p>
          </section>

          <section id="terms" className={styles.card}>
            <h2>04. Atelier Concierge &amp; Terms</h2>
            <p>
              Questions about bulk groomsmen commissions, aso-ebi fabrics, or
              order modifications can be directed to{" "}
              <a href={`mailto:${business.brandEmail}`}>
                {business.brandEmail}
              </a>{" "}
              or {business.phoneDisplay} ({business.atelierHours}).
            </p>
            <div
              style={{
                paddingTop: "8px",
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <Link href="/track" className="btn btn-primary">
                Track An Existing Order
              </Link>
              <Link href="/shop" className="btn btn-outline-dark">
                Browse Collection
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
