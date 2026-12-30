"use client";

import React, { useMemo, useState } from "react";
import type {
  ContactInquiry,
  InquiryStatus,
  NewsletterSubscriber,
  PromoCode,
  StoreSettings,
} from "@/lib/ops-store";
import styles from "../admin.module.css";

interface InboxSectionProps {
  inquiries: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDeleteItem: (kind: "inquiry" | "subscriber", id: string) => Promise<void>;
  onShowToast: (msg: string) => void;
}

export function InboxSection({
  inquiries,
  subscribers,
  onUpdateInquiryStatus,
  onDeleteItem,
  onShowToast,
}: InboxSectionProps) {
  const [subTab, setSubTab] = useState<"inquiries" | "subscribers">(
    "inquiries"
  );
  const [statusFilter, setStatusFilter] = useState<"All" | InquiryStatus>(
    "All"
  );

  const filteredInquiries = useMemo(() => {
    if (statusFilter === "All") return inquiries;
    return inquiries.filter((i) => i.status === statusFilter);
  }, [inquiries, statusFilter]);

  const handleCopyEmails = async () => {
    const list = subscribers.map((s) => s.email).join(", ");
    if (!list) return;
    try {
      await navigator.clipboard.writeText(list);
      onShowToast(`Copied ${subscribers.length} subscriber emails`);
    } catch {
      onShowToast("Copy blocked by browser — view emails below");
    }
  };

  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Client Messages &amp; Growth</span>
          <h2 className={styles.sectionHeading}>
            Atelier Inbox &amp; Private List
          </h2>
        </div>

        <div className={styles.pills}>
          <button
            type="button"
            onClick={() => setSubTab("inquiries")}
            className={`${styles.pill} ${
              subTab === "inquiries" ? styles.pillActive : ""
            }`}
          >
            Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("subscribers")}
            className={`${styles.pill} ${
              subTab === "subscribers" ? styles.pillActive : ""
            }`}
          >
            Private List ({subscribers.length})
          </button>
        </div>
      </div>

      {subTab === "inquiries" ? (
        <>
          <div className={styles.pills}>
            {(["All", "New", "Replied", "Archived"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`${styles.pill} ${
                  statusFilter === st ? styles.pillActive : ""
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredInquiries.length === 0 ? (
            <div className={styles.panelCard}>
              <p style={{ color: "var(--muted)", fontSize: "14px" }}>
                No client inquiries in this status.
              </p>
            </div>
          ) : (
            <div className={styles.listStack}>
              {filteredInquiries.map((inq) => (
                <article key={inq.id} className={styles.orderCard}>
                  <div className={styles.orderTop}>
                    <div>
                      <span className={styles.orderId}>{inq.id}</span>
                      <div className={styles.orderClient}>{inq.name}</div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                        {inq.email} &bull;{" "}
                        {new Date(inq.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <span className={styles.statusBadge}>{inq.status}</span>
                  </div>

                  <div style={{ fontSize: "14px", fontWeight: 600 }}>
                    {inq.subject}
                  </div>
                  <p
                    style={{
                      fontSize: "13.5px",
                      color: "var(--muted)",
                      lineHeight: 1.7,
                    }}
                  >
                    {inq.message}
                  </p>

                  <div className={styles.orderFooter}>
                    <select
                      value={inq.status}
                      aria-label={`Status for inquiry ${inq.id}`}
                      onChange={(e) =>
                        onUpdateInquiryStatus(
                          inq.id,
                          e.target.value as InquiryStatus
                        )
                      }
                      style={{
                        padding: "7px 10px",
                        border: "1px solid var(--border)",
                        background: "var(--surface)",
                        fontSize: "12.5px",
                        fontWeight: 600,
                      }}
                    >
                      <option value="New">New</option>
                      <option value="Replied">Replied</option>
                      <option value="Archived">Archived</option>
                    </select>

                    <div style={{ display: "flex", gap: "8px" }}>
                      <a
                        href={`mailto:${inq.email.replace(/[?&]/g, "")}?subject=${encodeURIComponent(`Re: ${inq.subject}`)}`}
                        onClick={() => onUpdateInquiryStatus(inq.id, "Replied")}
                        className={styles.secondaryBtn}
                      >
                        Reply via Email
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteItem("inquiry", inq.id)}
                        className={styles.dangerBtn}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h3>Private List Subscribers ({subscribers.length})</h3>
            <button
              type="button"
              onClick={handleCopyEmails}
              className={styles.secondaryBtn}
            >
              Copy All Emails
            </button>
          </div>

          {subscribers.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: "14px" }}>
              No newsletter subscribers yet.
            </p>
          ) : (
            <div className={styles.listStack}>
              {subscribers.map((sub) => (
                <div
                  key={sub.id}
                  style={{
                    padding: "10px 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "13.5px",
                        fontWeight: 600,
                        wordBreak: "break-all",
                      }}
                    >
                      {sub.email}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                      {sub.source} &bull;{" "}
                      {new Date(sub.subscribedAt).toLocaleDateString()}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteItem("subscriber", sub.id)}
                    className={styles.dangerBtn}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export interface AdminIntegrationsStatus {
  supabase: boolean;
  paystackMode: "live" | "test" | "unconfigured";
  email: boolean;
  customPasscode: boolean;
  customSessionSecret: boolean;
}

interface SettingsSectionProps {
  settings: StoreSettings;
  integrations: AdminIntegrationsStatus;
  onSaveSettings: (next: StoreSettings) => Promise<void>;
  onClearDemoData: () => Promise<void>;
  onUploadFile: (file: File) => Promise<string | null>;
  onPickMedia: (cb: (url: string) => void) => void;
}

type BrandAssetSlot = "lightLogoUrl" | "darkLogoUrl" | "faviconUrl";

export function SettingsSection({
  settings,
  integrations,
  onSaveSettings,
  onClearDemoData,
  onUploadFile,
  onPickMedia,
}: SettingsSectionProps) {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<BrandAssetSlot | null>(
    null
  );

  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoPercent, setNewPromoPercent] = useState("10");
  const [newPromoDesc, setNewPromoDesc] = useState("");

  const handleBrandUpload = async (
    slot: BrandAssetSlot,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingSlot(slot);
    try {
      const uploadedUrl = await onUploadFile(file);
      if (uploadedUrl) {
        setDraft((d) => ({
          ...d,
          business: { ...d.business, [slot]: uploadedUrl },
        }));
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(draft);
    } finally {
      setSaving(false);
    }
  };

  const addPromo = () => {
    const clean = newPromoCode.trim().toUpperCase();
    if (!clean) return;
    const pct = Math.min(90, Math.max(1, Number(newPromoPercent) || 10));
    const entry: PromoCode = {
      code: clean,
      discountPercent: pct,
      active: true,
      description: newPromoDesc.trim() || `${pct}% store privilege`,
    };
    setDraft((prev) => ({
      ...prev,
      promoCodes: [
        entry,
        ...prev.promoCodes.filter((p) => p.code !== clean),
      ],
    }));
    setNewPromoCode("");
    setNewPromoPercent("10");
    setNewPromoDesc("");
  };

  const handleClearDemo = async () => {
    if (
      !window.confirm(
        "Remove all current sample orders and client inquiries so your store starts clean for launch? Store settings, products, and newsletter subscribers stay intact."
      )
    ) {
      return;
    }
    setClearing(true);
    try {
      await onClearDemoData();
    } finally {
      setClearing(false);
    }
  };

  return (
    <form onSubmit={handleSave} className={styles.listStack}>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Commerce Rules, Atelier Info &amp; Stack</span>
          <h2 className={styles.sectionHeading}>
            Store Settings &amp; Production Controls
          </h2>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? "Saving Settings..." : "Save Store Settings"}
        </button>
      </div>

      {/* Production Integrations Health */}
      <div className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <h3>Production Integrations Status</h3>
          <span style={{ fontSize: "12px", color: "var(--muted)" }}>
            Configure keys in environment variables (.env.example)
          </span>
        </div>

        <div className={styles.kpiGrid}>
          <div
            style={{
              padding: "12px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
            }}
          >
            <div className={styles.kpiLabel}>Database &amp; Storage</div>
            <strong
              style={{
                fontSize: "13px",
                color: integrations.supabase
                  ? "var(--success)"
                  : "var(--accent)",
              }}
            >
              {integrations.supabase ? "Supabase Active" : "Local JSON Fallback"}
            </strong>
          </div>

          <div
            style={{
              padding: "12px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
            }}
          >
            <div className={styles.kpiLabel}>Paystack Payments</div>
            <strong
              style={{
                fontSize: "13px",
                color:
                  integrations.paystackMode === "unconfigured"
                    ? "var(--muted)"
                    : "var(--success)",
              }}
            >
              {integrations.paystackMode === "live"
                ? "Live Keys Active"
                : integrations.paystackMode === "test"
                  ? "Test Keys Active"
                  : "Manual Order Mode"}
            </strong>
          </div>

          <div
            style={{
              padding: "12px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
            }}
          >
            <div className={styles.kpiLabel}>Resend Emails</div>
            <strong
              style={{
                fontSize: "13px",
                color: integrations.email ? "var(--success)" : "var(--muted)",
              }}
            >
              {integrations.email ? "Connected" : "Not Configured"}
            </strong>
          </div>

          <div
            style={{
              padding: "12px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
            }}
          >
            <div className={styles.kpiLabel}>Admin Auth Hardening</div>
            <strong
              style={{
                fontSize: "13px",
                color:
                  integrations.customPasscode &&
                  integrations.customSessionSecret
                    ? "var(--success)"
                    : "var(--accent)",
              }}
            >
              {integrations.customPasscode && integrations.customSessionSecret
                ? "Custom Passcode & Secret"
                : !integrations.customPasscode &&
                    !integrations.customSessionSecret
                  ? "Default Passcode & Secret"
                  : !integrations.customPasscode
                    ? "Default Passcode"
                    : "Derived Secret (Set ADMIN_SESSION_SECRET)"}
            </strong>
          </div>
        </div>
      </div>

      {/* Brand Identity: Light Mode Logo, Dark Mode Logo & Favicon */}
      <div className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <h3>Brand Identity — Light Logo, Dark Logo &amp; Favicon</h3>
          <span style={{ fontSize: "12px", color: "var(--muted)" }}>
            PNG, WebP, JPG, AVIF (ICO supported for favicon) &bull; max 4 MB
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "16px",
          }}
        >
          {/* Light Mode Logo */}
          <div
            style={{
              padding: "14px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "var(--ink)",
              }}
            >
              Light Mode Logo
            </div>
            <div
              style={{
                minHeight: "76px",
                background: "#ffffff",
                border: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px",
              }}
            >
              {draft.business.lightLogoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={draft.business.lightLogoUrl}
                  alt="Light mode logo preview"
                  style={{
                    maxHeight: "44px",
                    maxWidth: "180px",
                    width: "auto",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <span
                  style={{
                    fontFamily: "var(--font-display), Georgia, serif",
                    fontSize: "17px",
                    letterSpacing: "0.14em",
                    color: "#111111",
                  }}
                >
                  ZINORA FITS
                </span>
              )}
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <label
                className="btn btn-primary"
                style={{
                  minHeight: "34px",
                  padding: "6px 12px",
                  fontSize: "10px",
                  cursor: "pointer",
                }}
              >
                {uploadingSlot === "lightLogoUrl" ? "Uploading..." : "Upload"}
                <input
                  type="file"
                  accept="image/png,image/webp,image/jpeg,image/avif"
                  style={{ display: "none" }}
                  disabled={uploadingSlot !== null}
                  onChange={(e) => void handleBrandUpload("lightLogoUrl", e)}
                />
              </label>
              <button
                type="button"
                className="btn btn-outline-dark"
                style={{ minHeight: "34px", padding: "6px 12px", fontSize: "10px" }}
                onClick={() =>
                  onPickMedia((url) =>
                    setDraft((d) => ({
                      ...d,
                      business: { ...d.business, lightLogoUrl: url },
                    }))
                  )
                }
              >
                Library
              </button>
              {draft.business.lightLogoUrl && (
                <button
                  type="button"
                  className={styles.dangerBtn}
                  style={{ minHeight: "34px", padding: "6px 10px", fontSize: "10px" }}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      business: { ...d.business, lightLogoUrl: "" },
                    }))
                  }
                >
                  Reset
                </button>
              )}
            </div>
            <div className={styles.field}>
              <label>Or image URL</label>
              <input
                type="text"
                placeholder="https://... or /uploads/..."
                value={draft.business.lightLogoUrl}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    business: { ...d.business, lightLogoUrl: e.target.value },
                  }))
                }
              />
            </div>
          </div>

          {/* Dark Mode Logo */}
          <div
            style={{
              padding: "14px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "var(--ink)",
              }}
            >
              Dark Mode Logo
            </div>
            <div
              style={{
                minHeight: "76px",
                background: "#121017",
                border: "1px solid #2d283b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px",
              }}
            >
              {draft.business.darkLogoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={draft.business.darkLogoUrl}
                  alt="Dark mode logo preview"
                  style={{
                    maxHeight: "44px",
                    maxWidth: "180px",
                    width: "auto",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <span
                  style={{
                    fontFamily: "var(--font-display), Georgia, serif",
                    fontSize: "17px",
                    letterSpacing: "0.14em",
                    color: "#f6f4fb",
                  }}
                >
                  ZINORA FITS
                </span>
              )}
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <label
                className="btn btn-primary"
                style={{
                  minHeight: "34px",
                  padding: "6px 12px",
                  fontSize: "10px",
                  cursor: "pointer",
                }}
              >
                {uploadingSlot === "darkLogoUrl" ? "Uploading..." : "Upload"}
                <input
                  type="file"
                  accept="image/png,image/webp,image/jpeg,image/avif"
                  style={{ display: "none" }}
                  disabled={uploadingSlot !== null}
                  onChange={(e) => void handleBrandUpload("darkLogoUrl", e)}
                />
              </label>
              <button
                type="button"
                className="btn btn-outline-dark"
                style={{ minHeight: "34px", padding: "6px 12px", fontSize: "10px" }}
                onClick={() =>
                  onPickMedia((url) =>
                    setDraft((d) => ({
                      ...d,
                      business: { ...d.business, darkLogoUrl: url },
                    }))
                  )
                }
              >
                Library
              </button>
              {draft.business.darkLogoUrl && (
                <button
                  type="button"
                  className={styles.dangerBtn}
                  style={{ minHeight: "34px", padding: "6px 10px", fontSize: "10px" }}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      business: { ...d.business, darkLogoUrl: "" },
                    }))
                  }
                >
                  Reset
                </button>
              )}
            </div>
            <div className={styles.field}>
              <label>Or image URL</label>
              <input
                type="text"
                placeholder="https://... or /uploads/..."
                value={draft.business.darkLogoUrl}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    business: { ...d.business, darkLogoUrl: e.target.value },
                  }))
                }
              />
            </div>
          </div>

          {/* Favicon */}
          <div
            style={{
              padding: "14px",
              border: "1px solid var(--border)",
              background: "var(--surface)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "var(--ink)",
              }}
            >
              Favicon (Browser Tab Icon)
            </div>
            <div
              style={{
                minHeight: "76px",
                background: "var(--white)",
                border: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "10px",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "4px 10px",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  fontSize: "11px",
                  color: "var(--ink)",
                  maxWidth: "100%",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={draft.business.faviconUrl || "/icons/icon-192.png"}
                  alt="Favicon tab preview"
                  width={18}
                  height={18}
                  style={{ width: "18px", height: "18px", objectFit: "contain", flexShrink: 0 }}
                />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  Zinora Fits — Luxury Fashion
                </span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={draft.business.faviconUrl || "/icons/icon-192.png"}
                alt="Favicon preview"
                width={32}
                height={32}
                style={{ width: "32px", height: "32px", objectFit: "contain" }}
              />
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <label
                className="btn btn-primary"
                style={{
                  minHeight: "34px",
                  padding: "6px 12px",
                  fontSize: "10px",
                  cursor: "pointer",
                }}
              >
                {uploadingSlot === "faviconUrl" ? "Uploading..." : "Upload"}
                <input
                  type="file"
                  accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/webp,image/jpeg,.ico"
                  style={{ display: "none" }}
                  disabled={uploadingSlot !== null}
                  onChange={(e) => void handleBrandUpload("faviconUrl", e)}
                />
              </label>
              <button
                type="button"
                className="btn btn-outline-dark"
                style={{ minHeight: "34px", padding: "6px 12px", fontSize: "10px" }}
                onClick={() =>
                  onPickMedia((url) =>
                    setDraft((d) => ({
                      ...d,
                      business: { ...d.business, faviconUrl: url },
                    }))
                  )
                }
              >
                Library
              </button>
              {draft.business.faviconUrl && (
                <button
                  type="button"
                  className={styles.dangerBtn}
                  style={{ minHeight: "34px", padding: "6px 10px", fontSize: "10px" }}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      business: { ...d.business, faviconUrl: "" },
                    }))
                  }
                >
                  Reset
                </button>
              )}
            </div>
            <div className={styles.field}>
              <label>Or icon URL</label>
              <input
                type="text"
                placeholder="https://... or /uploads/..."
                value={draft.business.faviconUrl}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    business: { ...d.business, faviconUrl: e.target.value },
                  }))
                }
              />
            </div>
          </div>
        </div>

        <p style={{ fontSize: "12px", color: "var(--muted)", marginTop: "10px" }}>
          Click <strong>Save Store Settings</strong> at the top to publish your
          custom logos and favicon across the storefront, header, footer, admin
          studio, and browser tab icon.
        </p>
      </div>

      {/* Exchange Rates & Shipping */}
      <div className={styles.overviewSplit}>
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h3>Geo-Currency Exchange Rates</h3>
            <span style={{ fontSize: "12px", color: "var(--muted)" }}>
              Base price in NGN ₦
            </span>
          </div>

          <div className={styles.formRow}>
            <div className={styles.field}>
              <label>NGN per 1 USD ($)</label>
              <input
                type="number"
                min={100}
                required
                value={draft.ngnPerUSD}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    ngnPerUSD: Number(e.target.value) || 1550,
                  }))
                }
              />
            </div>

            <div className={styles.field}>
              <label>NGN per 1 GBP (£)</label>
              <input
                type="number"
                min={100}
                required
                value={draft.ngnPerGBP}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    ngnPerGBP: Number(e.target.value) || 1950,
                  }))
                }
              />
            </div>
          </div>

          <div
            style={{
              padding: "10px 12px",
              background: "var(--surface)",
              border: "1px solid var(--border)",
              fontSize: "12.5px",
              color: "var(--muted)",
            }}
          >
            Preview: <strong>₦100,000</strong> ={" "}
            <strong>
              ${(100000 / Math.max(1, draft.ngnPerUSD)).toFixed(2)} USD
            </strong>{" "}
            &bull;{" "}
            <strong>
              £{(100000 / Math.max(1, draft.ngnPerGBP)).toFixed(2)} GBP
            </strong>
          </div>
        </div>

        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h3>Delivery Threshold &amp; Fee</h3>
          </div>

          <div className={styles.formRow}>
            <div className={styles.field}>
              <label>Free Delivery Above (NGN)</label>
              <input
                type="number"
                min={0}
                required
                value={draft.freeShippingThresholdNGN}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    freeShippingThresholdNGN: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>

            <div className={styles.field}>
              <label>Flat Delivery Fee (NGN)</label>
              <input
                type="number"
                min={0}
                required
                value={draft.flatShippingNGN}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    flatShippingNGN: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Business Contact, WhatsApp & Social Links */}
      <div className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <h3>Atelier Contact, WhatsApp Concierge &amp; Socials</h3>
        </div>

        <div className={styles.newGrid}>
          <div className={styles.field}>
            <label>Brand Email</label>
            <input
              type="email"
              required
              value={draft.business.brandEmail}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, brandEmail: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>Concierge Phone Display</label>
            <input
              type="text"
              required
              value={draft.business.phoneDisplay}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, phoneDisplay: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>WhatsApp Digits (no +)</label>
            <input
              type="text"
              placeholder="234800946672"
              value={draft.business.whatsappNumber}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, whatsappNumber: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>Studio Address</label>
            <input
              type="text"
              value={draft.business.studioAddress}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, studioAddress: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>Atelier Hours</label>
            <input
              type="text"
              value={draft.business.atelierHours}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, atelierHours: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>Instagram URL</label>
            <input
              type="url"
              value={draft.business.instagramUrl}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, instagramUrl: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>TikTok URL</label>
            <input
              type="url"
              value={draft.business.tiktokUrl}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, tiktokUrl: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>X (Twitter) URL</label>
            <input
              type="url"
              value={draft.business.xUrl}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, xUrl: e.target.value },
                }))
              }
            />
          </div>

          <div className={styles.field}>
            <label>Facebook URL</label>
            <input
              type="url"
              value={draft.business.facebookUrl}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  business: { ...d.business, facebookUrl: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </div>

      {/* Promo Codes */}
      <div className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <h3>Promo &amp; VIP Discount Codes ({draft.promoCodes.length})</h3>
        </div>

        <div className={styles.listStack}>
          {draft.promoCodes.map((promo, idx) => (
            <div
              key={`${promo.code}-${idx}`}
              style={{
                padding: "12px",
                background: "var(--surface)",
                border: "1px solid var(--border)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: "var(--accent)" }}>
                  {promo.code} &bull; {promo.discountPercent}% OFF
                </div>
                <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                  {promo.description}
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      promoCodes: prev.promoCodes.map((item, i) =>
                        i === idx ? { ...item, active: !item.active } : item
                      ),
                    }))
                  }
                  style={{
                    borderColor: promo.active
                      ? "var(--success)"
                      : "var(--border)",
                    color: promo.active ? "var(--success)" : "var(--muted)",
                  }}
                >
                  {promo.active ? "Active" : "Paused"}
                </button>
                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      promoCodes: prev.promoCodes.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div
          className={styles.promoAddGrid}
          style={{
            paddingTop: "12px",
            borderTop: "1px solid var(--border)",
          }}
        >
          <div className={styles.field}>
            <label>New Code</label>
            <input
              type="text"
              placeholder="LAGOS20"
              value={newPromoCode}
              onChange={(e) => setNewPromoCode(e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label>% Off</label>
            <input
              type="number"
              min={1}
              max={90}
              value={newPromoPercent}
              onChange={(e) => setNewPromoPercent(e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label>Description</label>
            <input
              type="text"
              placeholder="Holiday trunk privilege"
              value={newPromoDesc}
              onChange={(e) => setNewPromoDesc(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={addPromo}
            className={styles.secondaryBtn}
            style={{ height: "38px" }}
          >
            + Add Code
          </button>
        </div>
      </div>

      {/* Go-Live Controls */}
      <div className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <h3>Go-Live Launch Controls</h3>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <p style={{ fontSize: "13px", color: "var(--muted)", maxWidth: "560px" }}>
            Ready to launch for real customers? Remove only the built-in sample
            demo orders and inquiries. Real customer orders, inquiries,
            products, hero slides, business settings, and subscribers stay
            intact.
          </p>
          <button
            type="button"
            disabled={clearing}
            onClick={handleClearDemo}
            className={styles.dangerBtn}
          >
            {clearing
              ? "Clearing..."
              : "Clear Demo Orders & Inquiries"}
          </button>
        </div>
      </div>
    </form>
  );
}
