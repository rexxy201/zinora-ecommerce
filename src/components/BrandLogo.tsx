/* eslint-disable @next/next/no-img-element */
"use client";

import { useStore } from "@/context/StoreContext";
import styles from "./BrandLogo.module.css";

interface BrandLogoProps {
  surface?: "auto" | "light" | "dark";
  size?: "nav" | "footer" | "drawer";
}

export default function BrandLogo({
  surface = "auto",
  size = "nav",
}: BrandLogoProps) {
  const { storeSettings, theme } = useStore();
  const { business } = storeSettings;

  const effective = surface === "auto" ? theme : surface;
  const logoSrc =
    effective === "dark"
      ? business.darkLogoUrl || business.lightLogoUrl
      : business.lightLogoUrl || business.darkLogoUrl;

  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="ZINORA FITS"
        className={`${styles.logoImg} ${styles[size]}`}
      />
    );
  }

  return (
    <span className={`${styles.wordmark} ${styles[`wordmark_${size}`]}`}>
      <span>ZINORA FITS</span>
      <span className={styles.dot} aria-hidden="true" />
    </span>
  );
}
