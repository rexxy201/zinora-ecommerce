"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { CURRENCY_LIST } from "@/lib/currency";
import styles from "./MobileBottomNav.module.css";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, openCart, currency, setCurrency } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <nav
        className={styles.bar}
        aria-label="Mobile Bottom Navigation"
        id="mobile-bottom-nav"
      >
        <Link
          href="/"
          className={`${styles.tab} ${pathname === "/" ? styles.tabActive : ""}`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
          </svg>
          <span>Home</span>
        </Link>

        <Link
          href="/shop"
          className={`${styles.tab} ${
            pathname.startsWith("/shop") || pathname.startsWith("/products")
              ? styles.tabActive
              : ""
          }`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          <span>Shop</span>
        </Link>

        <Link href="/#gallery" className={styles.tab}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="1.5" />
            <path d="M21 16l-5-5-6 6-3-3-4 4" />
          </svg>
          <span>Lookbook</span>
        </Link>

        <button
          type="button"
          onClick={openCart}
          className={`${styles.tab} ${
            pathname === "/cart" ? styles.tabActive : ""
          }`}
          aria-label={`Open bag (${cartCount} items)`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M6 7h12l-1 13H7L6 7z" />
            <path d="M9 7V5a3 3 0 0 1 6 0v2" />
          </svg>
          {cartCount > 0 && (
            <span className={styles.tabBadge}>{cartCount}</span>
          )}
          <span>Bag</span>
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className={`${styles.tab} ${menuOpen ? styles.tabActive : ""}`}
          aria-label="Open app menu"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
          <span>Menu</span>
        </button>
      </nav>

      {menuOpen && (
        <>
          <div
            className={styles.sheetBackdrop}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Zinora Fits App Menu"
          >
            <div className={styles.sheetHandle} />
            <div className={styles.sheetHeader}>
              <span className={styles.sheetBrand}>ZINORA FITS</span>
              <button
                type="button"
                className={styles.sheetClose}
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <div className={styles.sheetGrid}>
              <Link
                href="/shop?category=men"
                className={styles.sheetCatCard}
                onClick={() => setMenuOpen(false)}
              >
                Men
              </Link>
              <Link
                href="/shop?category=women"
                className={styles.sheetCatCard}
                onClick={() => setMenuOpen(false)}
              >
                Women
              </Link>
              <Link
                href="/shop?category=children"
                className={styles.sheetCatCard}
                onClick={() => setMenuOpen(false)}
              >
                Children
              </Link>
            </div>

            <ul className={styles.sheetList}>
              <li>
                <Link
                  href="/shop"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>All Creations</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?saved=1"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Saved Wishlist</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Our Story &amp; Atelier</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/#gallery"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Lookbook Gallery</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Contact Lagos Atelier</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Shopping Bag ({cartCount})</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Track My Order</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/policies"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Shipping &amp; Policies</span>
                  <span>→</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className={styles.sheetLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Admin Studio</span>
                  <span>Manage →</span>
                </Link>
              </li>
            </ul>

            <div className={styles.sheetCurrency}>
              <span>Currency</span>
              <div className={styles.currencyPills}>
                {CURRENCY_LIST.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`${styles.currencyPill} ${
                      currency === c.code ? styles.currencyPillActive : ""
                    }`}
                  >
                    {c.code} {c.symbol}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
