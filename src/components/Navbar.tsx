"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { CURRENCY_LIST, CurrencyCode } from "@/lib/currency";
import styles from "./Navbar.module.css";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Men", href: "/shop?category=men" },
  { label: "Women", href: "/shop?category=women" },
  { label: "Children", href: "/shop?category=children" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const { currency, setCurrency, cartCount, wishlist, openCart } = useStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      id="zinora-navbar"
      className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}
    >
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Zinora Fits Home">
          <span>ZINORA</span>
          <span className={styles.logoDot} aria-hidden="true" />
        </Link>

        <nav aria-label="Primary Navigation">
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => {
              const active = item.href === pathname;
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="link-underline"
                    data-active={active ? "true" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.actions}>
          <label htmlFor="currency-switcher" className="sr-only">
            Currency
          </label>
          <select
            id="currency-switcher"
            aria-label="Select currency"
            className={styles.currencySelect}
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          >
            {CURRENCY_LIST.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} {c.symbol}
              </option>
            ))}
          </select>

          <Link
            href="/shop?saved=1"
            className={styles.textAction}
            aria-label={`Wishlist (${wishlist.length} saved items)`}
          >
            Wishlist (
            <span className={styles.countAccent}>{wishlist.length}</span>)
          </Link>

          <button
            id="open-bag-button"
            type="button"
            onClick={openCart}
            className={styles.textAction}
            aria-label={`Open shopping bag (${cartCount} items)`}
          >
            Bag (<span className={styles.countAccent}>{cartCount}</span>)
          </button>

          <Link
            href="/shop"
            className={styles.iconBtn}
            aria-label="Search catalog"
            title="Search catalog"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </Link>

          <Link
            href="/shop?saved=1"
            className={`${styles.iconBtn} ${styles.wishBtn}`}
            aria-label={`Saved wishlist (${wishlist.length} items)`}
            title="Wishlist"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M12 21s-7-4.5-9.3-8.5C.8 9.1 2.7 5 6.5 5c2.1 0 3.7 1.2 4.5 2.6C11.8 6.2 13.4 5 15.5 5c3.8 0 5.7 4.1 3.8 7.5C19 16.5 12 21 12 21z" />
            </svg>
            {wishlist.length > 0 && <span className={styles.wishDot} />}
          </Link>
        </div>
      </div>
    </header>
  );
}
