"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";

export default function Toast() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: "calc(78px + env(safe-area-inset-bottom, 0px))",
        right: "16px",
        left: "auto",
        maxWidth: "calc(100vw - 32px)",
        zIndex: 300,
        background: "var(--white)",
        color: "var(--ink)",
        border: "1px solid var(--accent)",
        borderRadius: "0",
        padding: "14px 20px",
        fontSize: "13px",
        letterSpacing: "0.3px",
        boxShadow: "0 14px 36px rgba(17, 17, 17, 0.14)",
        display: "flex",
        alignItems: "center",
        gap: "10px",
      }}
    >
      <span
        style={{
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          background: "var(--accent)",
          flexShrink: 0,
        }}
      />
      <span>{toastMessage}</span>
    </div>
  );
}
