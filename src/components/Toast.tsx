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
        bottom: "24px",
        right: "24px",
        zIndex: 300,
        background: "#0a0a0a",
        color: "#f5e6c8",
        border: "1px solid rgba(212, 175, 55, 0.55)",
        borderRadius: "6px",
        padding: "14px 20px",
        fontSize: "13px",
        letterSpacing: "0.3px",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.25)",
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
          background: "#d4af37",
          flexShrink: 0,
        }}
      />
      <span>{toastMessage}</span>
    </div>
  );
}
