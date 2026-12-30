"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { CURRENCY_LIST, CurrencyCode } from "@/lib/currency";
import BrandLogo from "./BrandLogo";
import styles from "./Navbar.module.css";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Men", href: "/shop?category=men" },
  { label: "Women", href: "/shop?category=women" },
  { label: "Children", href: "/shop?category=children" },
  { label: "Track", href: "/track" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

function NavLinksInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const saved = searchParams.get("saved");

  return (
    <ul className={styles.navList}>
      {NAV_ITEMS.map((item) => {
        let active = false;
        if (item.href === "/") {
          active = pathname === "/";
        } else if (item.href === "/shop") {
          active = pathname === "/shop" && !category && saved !== "1";
        } else if (item.href.startsWith("/shop?category=")) {
          const itemCat = item.href.split("=")[1];
          active = pathname === "/shop" && category === itemCat;
        } else if (item.href === "/track") {
          active = pathname === "/track";
        }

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
  );
}

function NavLinksFallback() {
  return (
    <ul className={styles.navList}>
      {NAV_ITEMS.map((item) => (
        <li key={item.label}>
          <Link href={item.href} className="link-underline">
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const { currency, setCurrency, theme, toggleTheme, cartCount, wishlist, openCart } =
    useStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSearchClick = () => {
    if (pathname === "/shop") {
      const shopInput = document.getElementById(
        "shop-search-input"
      ) as HTMLInputElement | null;
      if (shopInput) {
        shopInput.scrollIntoView({ behavior: "smooth", block: "center" });
        shopInput.focus();
        return;
      }
    }
    setSearchOpen((prev) => !prev);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <>
      <header
        id="zinora-navbar"
        className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}
      >
        <div className={styles.inner}>
          <Link href="/" className={styles.logo} aria-label="ZINORA FITS Home">
            <BrandLogo surface="auto" size="nav" />
          </Link>

          <nav aria-label="Primary Navigation">
            <Suspense fallback={<NavLinksFallback />}>
              <NavLinksInner />
            </Suspense>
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

            <button
              type="button"
              onClick={toggleTheme}
              className={styles.iconBtn}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={theme === "dark" ? "Light Mode" : "Dark Mode"}
            >
              {theme === "dark" ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={handleSearchClick}
              className={styles.iconBtn}
              aria-label="Search catalog"
              aria-expanded={searchOpen}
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
            </button>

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

            {/* Visible on 769px–1023px split-screen desktop (and mobile top bar) */}
            <button
              type="button"
              onClick={openCart}
              className={`${styles.iconBtn} ${styles.compactOnly}`}
              aria-label={`Open shopping bag (${cartCount} items)`}
              title="Shopping Bag"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M6 7h12l1 13H5L6 7z" />
                <path d="M9 7V5a3 3 0 0 1 6 0v2" />
              </svg>
              {cartCount > 0 && (
                <span className={styles.bagBadge}>{cartCount}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={`${styles.iconBtn} ${styles.compactOnly}`}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              title="Menu"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </div>

        {searchOpen && (
          <form onSubmit={handleSearchSubmit} className={styles.searchDrawer}>
            <div className={styles.searchDrawerInner}>
              <label htmlFor="navbar-search-input" className="sr-only">
                Search Zinora catalog
              </label>
              <input
                ref={searchInputRef}
                id="navbar-search-input"
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search kaftans, silk boubous, adire..."
                className={styles.searchInput}
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              <button
                type="button"
                className={styles.searchClose}
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
              >
                ×
              </button>
            </div>
          </form>
        )}
      </header>

      {menuOpen && (
        <>
          <div
            className={styles.drawerBackdrop}
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            className={styles.menuDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
          >
            <div className={styles.drawerHeader}>
              <BrandLogo surface="auto" size="drawer" />
              <button
                type="button"
                className={styles.drawerClose}
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <nav className={styles.drawerNav} aria-label="Menu Links">
              <Link href="/" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
              <Link href="/shop" onClick={() => setMenuOpen(false)}>
                Shop All Pieces
              </Link>
              <Link
                href="/shop?category=men"
                onClick={() => setMenuOpen(false)}
              >
                Men&apos;s Tailoring
              </Link>
              <Link
                href="/shop?category=women"
                onClick={() => setMenuOpen(false)}
              >
                Women&apos;s Couture
              </Link>
              <Link
                href="/shop?category=children"
                onClick={() => setMenuOpen(false)}
              >
                Children&apos;s Wear
              </Link>
              <Link href="/#gallery" onClick={() => setMenuOpen(false)}>
                Lookbook Gallery
              </Link>
              <Link href="/track" onClick={() => setMenuOpen(false)}>
                Track My Order
              </Link>
              <Link href="/policies" onClick={() => setMenuOpen(false)}>
                Shipping &amp; Policies
              </Link>
              <Link href="/#about" onClick={() => setMenuOpen(false)}>
                Our Story
              </Link>
              <Link href="/#contact" onClick={() => setMenuOpen(false)}>
                Contact Atelier
              </Link>
              <Link href="/admin" onClick={() => setMenuOpen(false)}>
                Admin Studio
              </Link>
            </nav>

            <div className={styles.drawerFooter}>
              <span>Display Currency</span>
              <div className={styles.drawerCurrency}>
                {CURRENCY_LIST.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    className={`${styles.currBtn} ${
                      currency === c.code ? styles.currBtnActive : ""
                    }`}
                    onClick={() => setCurrency(c.code)}
                  >
                    {c.code} {c.symbol}
                  </button>
                ))}
              </div>
              <span style={{ marginTop: "6px" }}>Appearance</span>
              <button
                type="button"
                className={`${styles.currBtn} ${
                  theme === "dark" ? styles.currBtnActive : ""
                }`}
                onClick={toggleTheme}
              >
                {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
