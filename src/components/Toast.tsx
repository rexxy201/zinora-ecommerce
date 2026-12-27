"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import styles from "./Toast.module.css";

export default function Toast() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div role="status" aria-live="polite" className={styles.toast}>
      <span className={styles.dot} aria-hidden="true" />
      <span>{toastMessage}</span>
    </div>
  );
}
