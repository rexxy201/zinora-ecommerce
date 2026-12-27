"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import styles from "./PwaManager.module.css";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

export default function PwaManager() {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    () => true
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore SW registration failure in unsupported environments
      });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <>
      {!isOnline && (
        <div className={styles.offlineBanner} role="status" aria-live="polite">
          <span className={styles.offlineDot} />
          <span>
            Offline mode — browsing cached Zinora catalog, story &amp; photos
          </span>
        </div>
      )}

      {deferredPrompt && !dismissed && (
        <div
          className={styles.installBar}
          role="region"
          aria-label="Install Zinora Fits App"
        >
          <div className={styles.installInfo}>
            <span className={styles.installTitle}>Install Zinora Fits App</span>
            <span className={styles.installSub}>
              Fast shopping &amp; offline lookbook access
            </span>
          </div>
          <div className={styles.installActions}>
            <button
              type="button"
              onClick={handleInstall}
              className={styles.installBtn}
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className={styles.dismissBtn}
              aria-label="Dismiss install prompt"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
