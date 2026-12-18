"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import styles from "./WhatsAppButton.module.css";

export default function WhatsAppButton() {
  const { storeSettings } = useStore();
  const digits = (storeSettings.business.whatsappNumber || "").replace(
    /[^\d]/g,
    ""
  );

  if (!digits) return null;

  const message = encodeURIComponent(
    "Hello Zinora Fits Lagos Atelier, I would love styling assistance with a piece."
  );

  return (
    <a
      href={`https://wa.me/${digits}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Zinora Atelier on WhatsApp"
      className={styles.fab}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
      <span className={styles.label}>Atelier Chat</span>
    </a>
  );
}
