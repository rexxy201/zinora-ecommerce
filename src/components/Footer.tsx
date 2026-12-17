"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./Footer.module.css";

type AccordionSection = "shop" | "house" | "contact";

export default function Footer() {
  const [openSection, setOpenSection] = useState<AccordionSection | null>(null);

  const toggleSection = (section: AccordionSection) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          {/* Brand Column */}
          <div className={styles.brandCol}>
            <Link href="/" className={styles.logo}>
              ZINORA FITS
            </Link>
            <p className={styles.brandTagline}>
              Crafted Heritage, Designed for Today. Contemporary African
              bespoke tailoring and luxury capsule wear — hand-finished in
              Lagos for clients worldwide.
            </p>
            <div className={styles.socials} aria-label="Social Media">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className={styles.socialLink}
              >
                IG
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className={styles.socialLink}
              >
                TK
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className={styles.socialLink}
              >
                X
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className={styles.socialLink}
              >
                FB
              </a>
            </div>
          </div>

          {/* Shop Column / Mobile Accordion */}
          <div className={styles.col}>
            <button
              type="button"
              className={styles.colHeader}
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

          {/* House Column / Mobile Accordion */}
          <div className={styles.col}>
            <button
              type="button"
              className={styles.colHeader}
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
              <Link href="/#about">Our Story</Link>
              <Link href="/#gallery">The Gallery</Link>
              <Link href="/#contact">Contact Atelier</Link>
              <Link href="/cart">Shopping Bag</Link>
              <Link href="/admin">Admin Studio</Link>
            </div>
          </div>

          {/* Contact Us Column / Mobile Accordion */}
          <div className={styles.col}>
            <button
              type="button"
              className={styles.colHeader}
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
              <a href="mailto:hello@zinorafits.com">hello@zinorafits.com</a>
              <span className={styles.staticLine}>
                Victoria Island, Lagos, Nigeria
              </span>
              <a href="tel:+234800946672">+234 800 ZINORA</a>
              <span className={styles.staticLine}>
                Mon &ndash; Sat: 9AM &ndash; 6PM WAT
              </span>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>&copy; 2026 Zinora Fits. Crafted Heritage, Designed for Today.</span>
          <span className={styles.shippingNote}>
            Worldwide Express &bull; Nigeria &bull; United Kingdom &bull; USA
          </span>
        </div>
      </div>
    </footer>
  );
}
