"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import styles from "./Footer.module.css";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { showToast } = useStore();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setEmail("");
    showToast("Welcome to the Zinora Fits inner circle!");
  };

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div>
            <Link href="/" className={styles.logo}>
              ZINORA
            </Link>
            <p className={styles.brandCopy}>
              Affordable luxury fashion rooted in African heritage. Dressing
              men, women, and children in confidence from Lagos to the world
              since 2024.
            </p>
            <div className={styles.socials}>
              <a
                href="#contact"
                className={styles.socialLink}
                aria-label="Instagram"
              >
                IG
              </a>
              <a
                href="#contact"
                className={styles.socialLink}
                aria-label="TikTok"
              >
                TK
              </a>
              <a href="#contact" className={styles.socialLink} aria-label="X">
                X
              </a>
              <a
                href="#contact"
                className={styles.socialLink}
                aria-label="Facebook"
              >
                FB
              </a>
            </div>
          </div>

          <div className={styles.col}>
            <h3>Shop</h3>
            <ul>
              <li>
                <Link href="/shop">All Pieces</Link>
              </li>
              <li>
                <Link href="/shop?category=men">Men</Link>
              </li>
              <li>
                <Link href="/shop?category=women">Women</Link>
              </li>
              <li>
                <Link href="/shop?category=children">Children</Link>
              </li>
            </ul>
          </div>

          <div className={styles.col}>
            <h3>House</h3>
            <ul>
              <li>
                <Link href="/#about">Our Story</Link>
              </li>
              <li>
                <Link href="/#gallery">Lookbook Gallery</Link>
              </li>
              <li>
                <Link href="/#contact">Contact Atelier</Link>
              </li>
              <li>
                <Link href="/cart">Shopping Bag</Link>
              </li>
              <li>
                <Link href="/admin">Admin Studio</Link>
              </li>
            </ul>
          </div>

          <div className={styles.col}>
            <h3>Private List</h3>
            <p className={styles.brandCopy}>
              Receive early access to seasonal drops and 10% off your first
              order with code <strong>ZINORA10</strong>.
            </p>
            <form onSubmit={handleSubscribe} className={styles.newsletterForm}>
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className={styles.newsletterInput}
              />
              <button type="submit" className={styles.newsletterBtn}>
                Join
              </button>
            </form>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            © {new Date().getFullYear()} Zinora Fits. All rights reserved.
            Crafted with African pride in Lagos, Nigeria.
          </span>
          <span>NGN ₦ · USD $ · GBP £</span>
        </div>
      </div>
    </footer>
  );
}
