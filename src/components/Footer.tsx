"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import BrandLogo from "./BrandLogo";
import styles from "./Footer.module.css";

type AccordionSection = "shop" | "house" | "contact";

export default function Footer() {
  const { storeSettings } = useStore();
  const { business } = storeSettings;
  const [openSection, setOpenSection] = useState<AccordionSection | null>(null);

  const toggleSection = (section: AccordionSection) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const phoneDigits = business.phoneDisplay.replace(/[^+\d]/g, "");
  const telHref = phoneDigits.length >= 7 ? `tel:${phoneDigits}` : undefined;

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          {/* Brand Column */}
          <div className={styles.brandCol}>
            <Link href="/" className={styles.logo} aria-label="ZINORA FITS Home">
              <BrandLogo surface="auto" size="footer" />
            </Link>
            <p className={styles.brandTagline}>
              Crafted Heritage, Designed for Today. Contemporary African
              bespoke tailoring and luxury capsule wear — hand-finished in
              Lagos for clients worldwide.
            </p>
            <div className={styles.socials} aria-label="Social Media">
              {business.instagramUrl && (
                <a
                  href={business.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className={styles.socialLink}
                >
                  IG
                </a>
              )}
              {business.tiktokUrl && (
                <a
                  href={business.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className={styles.socialLink}
                >
                  TK
                </a>
              )}
              {business.xUrl && (
                <a
                  href={business.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className={styles.socialLink}
                >
                  X
                </a>
              )}
              {business.facebookUrl && (
                <a
                  href={business.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className={styles.socialLink}
                >
                  FB
                </a>
              )}
            </div>
          </div>

          {/* Shop Column */}
          <div className={styles.col}>
            <h3 className={styles.colHeadingDesktop}>Shop</h3>
            <button
              type="button"
              className={styles.colHeaderMobile}
              aria-expanded={openSection === "shop"}
              onClick={() => toggleSection("shop")}
            >
              <span>Shop</span>
              <span className={styles.chevron} aria-hidden="true">
                {openSection === "shop" ? "−" : "+"}
              </span>
            </button>
            <div
              className={`${styles.colLinks} ${
                openSection === "shop" ? styles.colLinksOpen : ""
              }`}
            >
              <Link href="/shop">All Pieces</Link>
              <Link href="/shop?category=men">Men&apos;s Tailoring</Link>
              <Link href="/shop?category=women">Women&apos;s Couture</Link>
              <Link href="/shop?category=children">Children&apos;s Wear</Link>
              <Link href="/shop?saved=1">Saved Wishlist</Link>
            </div>
          </div>

          {/* House Column */}
          <div className={styles.col}>
            <h3 className={styles.colHeadingDesktop}>House</h3>
            <button
              type="button"
              className={styles.colHeaderMobile}
              aria-expanded={openSection === "house"}
              onClick={() => toggleSection("house")}
            >
              <span>House</span>
              <span className={styles.chevron} aria-hidden="true">
                {openSection === "house" ? "−" : "+"}
              </span>
            </button>
            <div
              className={`${styles.colLinks} ${
                openSection === "house" ? styles.colLinksOpen : ""
              }`}
            >
              <Link href="/track">Track My Order</Link>
              <Link href="/policies">Shipping &amp; Policies</Link>
              <Link href="/#about">Our Story</Link>
              <Link href="/#gallery">The Gallery</Link>
              <Link href="/admin" rel="nofollow">Admin Studio</Link>
            </div>
          </div>

          {/* Contact Us Column */}
          <div className={styles.col}>
            <h3 className={styles.colHeadingDesktop}>Contact Us</h3>
            <button
              type="button"
              className={styles.colHeaderMobile}
              aria-expanded={openSection === "contact"}
              onClick={() => toggleSection("contact")}
            >
              <span>Contact Us</span>
              <span className={styles.chevron} aria-hidden="true">
                {openSection === "contact" ? "−" : "+"}
              </span>
            </button>
            <div
              className={`${styles.colLinks} ${
                openSection === "contact" ? styles.colLinksOpen : ""
              }`}
            >
              <a href={`mailto:${business.brandEmail}`}>
                {business.brandEmail}
              </a>
              <span className={styles.staticLine}>
                {business.studioAddress}
              </span>
              {telHref ? (
                <a href={telHref}>{business.phoneDisplay}</a>
              ) : (
                <span className={styles.staticLine}>
                  {business.phoneDisplay}
                </span>
              )}
              <span className={styles.staticLine}>{business.atelierHours}</span>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            &copy; 2026 Zinora Fits. Crafted Heritage, Designed for Today.
          </span>
          <span className={styles.shippingNote}>
            Worldwide Express &bull; Nigeria &bull; United Kingdom &bull; USA
          </span>
        </div>
      </div>
    </footer>
  );
}
