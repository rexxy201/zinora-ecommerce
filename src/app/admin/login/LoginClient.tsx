"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

interface LoginClientProps {
  showDefaultHint: boolean;
  faviconUrl?: string;
  lightLogoUrl?: string;
}

export default function LoginClient({
  showDefaultHint,
  faviconUrl,
  lightLogoUrl,
}: LoginClientProps) {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [remember, setRemember] = useState(true);
  const [showCode, setShowCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, remember }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setError(err.error || "Incorrect atelier passcode.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while verifying passcode. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const iconSrc = faviconUrl || lightLogoUrl || "/icons/icon-192.png";

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.iconWrap}>
            <Image
              src={iconSrc}
              alt="ZinoraFits"
              width={48}
              height={48}
              style={{ objectFit: "contain" }}
            />
          </div>
          <div>
            <span className={styles.eyebrow}>Protected Studio</span>
            <h1>ZinoraFits Admin Login</h1>
          </div>
        </div>

        <p className={styles.desc}>
          Enter your atelier passcode to manage KPI analytics, orders, hero
          slides, creations inventory, client inquiries, and store rates.
          Sessions are secured with an HTTP-only signed cookie.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="admin-passcode">Atelier Passcode</label>
            <div className={styles.inputRow}>
              <input
                id="admin-passcode"
                type={showCode ? "text" : "password"}
                required
                autoFocus
                autoComplete="current-password"
                placeholder="Enter atelier passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                className={styles.toggleBtn}
              >
                {showCode ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Keep session active for 7 days (HTTP-only cookie)</span>
          </label>

          <button
            id="admin-login-submit"
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%" }}
          >
            {loading ? "Verifying..." : "Unlock Admin Studio"}
          </button>
        </form>

        <div className={styles.footer}>
          {showDefaultHint ? (
            <div className={styles.hintRow}>
              <span>
                Default passcode: <strong>ZINORA2026</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPasscode("ZINORA2026");
                  setError(null);
                }}
                className={styles.fillBtn}
              >
                Auto-fill
              </button>
            </div>
          ) : (
            <span className={styles.customNote}>
              Configured via ADMIN_PASSCODE environment variable
            </span>
          )}

          <Link href="/" className={styles.backLink}>
            &larr; Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
