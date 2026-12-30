"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@/data/products";
import { CURRENCY_LIST } from "@/lib/currency";
import type { MediaAsset, StoreContent } from "@/lib/content-store";
import type {
  AdminOpsData,
  InquiryStatus,
  OrderRecord,
  StoreSettings,
} from "@/lib/ops-store";
import { useStore } from "@/context/StoreContext";
import OverviewSection from "./components/OverviewSection";
import OrdersSection from "./components/OrdersSection";
import CatalogSection from "./components/CatalogSection";
import {
  CollectionsStoryEditor,
  HeroSliderEditor,
  LookbookEditor,
  MediaLibrarySection,
} from "./components/CmsSections";
import {
  type AdminIntegrationsStatus,
  InboxSection,
  SettingsSection,
} from "./components/InboxSettingsSections";
import styles from "./admin.module.css";

export type AdminSectionTab =
  | "overview"
  | "orders"
  | "hero"
  | "products"
  | "collections"
  | "gallery"
  | "inbox"
  | "settings"
  | "media";

interface AdminClientProps {
  initialContent: StoreContent;
  initialMedia: MediaAsset[];
  initialOps: AdminOpsData;
  integrations: AdminIntegrationsStatus;
}

const SECTION_TITLES: Record<
  AdminSectionTab,
  { title: string; subtitle: string }
> = {
  overview: {
    title: "Overview & Telemetry",
    subtitle: "Lagos Atelier Revenue, Geo-Currency Split & Order Pipeline",
  },
  orders: {
    title: "Orders & Tailoring",
    subtitle: "Track Customer Checkout Submissions & Fulfillment Stages",
  },
  hero: {
    title: "Hero Slider (3)",
    subtitle: "Customize Auto-Playing Homepage Pictures, Headlines & CTAs",
  },
  products: {
    title: "Creations Catalog",
    subtitle: "Manage Products, Pricing, Stock Counts, Sizes & Galleries",
  },
  collections: {
    title: "Collections & Story",
    subtitle: "Department Covers & Atelier Editorial Biography",
  },
  gallery: {
    title: "Lookbook Gallery",
    subtitle: "Editorial Looks & Interactive Lightbox Archive",
  },
  inbox: {
    title: "Inbox & Private List",
    subtitle: "Client Tailoring Inquiries & Newsletter Subscribers",
  },
  settings: {
    title: "Store Settings",
    subtitle: "Exchange Rates, Shipping Rules & Active Promo Codes",
  },
  media: {
    title: "Media Library",
    subtitle: "Shared Uploaded Creations & Studio Editorial Assets",
  },
};

export default function AdminClient({
  initialContent,
  initialMedia,
  initialOps,
  integrations,
}: AdminClientProps) {
  const router = useRouter();
  const {
    currency,
    setCurrency,
    format,
    showToast,
    refreshStoreSettings,
  } = useStore();

  const [tab, setTab] = useState<AdminSectionTab>("overview");
  const [content, setContent] = useState<StoreContent>(initialContent);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(initialMedia);
  const [ops, setOps] = useState<AdminOpsData>(initialOps);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [pickerCallback, setPickerCallback] = useState<
    ((url: string) => void) | null
  >(null);

  const pendingOrdersCount = ops.orders.filter(
    (o) => o.status === "Pending" || o.status === "Tailoring"
  ).length;
  const newInboxCount = ops.inquiries.filter((i) => i.status === "New").length;

  useEffect(() => {
    if (!pickerCallback && !moreSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPickerCallback(null);
        setMoreSheetOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerCallback, moreSheetOpen]);

  const cycleCurrency = () => {
    const idx = CURRENCY_LIST.findIndex((c) => c.code === currency);
    const next = CURRENCY_LIST[(idx + 1) % CURRENCY_LIST.length];
    setCurrency(next.code);
  };

  const handleLockOut = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    showToast("Admin Studio locked");
    router.replace("/admin/login");
    router.refresh();
  };

  const persistContent = async (
    next: StoreContent,
    successMessage?: string
  ) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) throw new Error("Save failed");
      const saved = (await res.json()) as StoreContent;
      setContent(saved);
      setDirty(false);
      showToast(successMessage || "All storefront changes published live");
      router.refresh();
    } catch {
      showToast("Error saving storefront changes — please retry");
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return null;
      }
      const data = (await res.json()) as {
        url?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        showToast(data.error || "Upload failed");
        return null;
      }
      setMediaAssets((prev) => [
        {
          url: data.url!,
          name: data.fileName || file.name,
          source: "uploaded",
        },
        ...prev,
      ]);
      return data.url;
    } catch {
      showToast("Upload failed — check connection");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const updateHeroSlide = (
    id: string,
    patch: Partial<StoreContent["heroSlides"][number]>,
    autoSave = false
  ) => {
    const next: StoreContent = {
      ...content,
      heroSlides: content.heroSlides.map((slide) =>
        slide.id === id ? { ...slide, ...patch } : slide
      ),
    };
    setContent(next);
    setDirty(true);
    if (autoSave) {
      persistContent(next, `Updated ${id}`);
    }
  };

  const updateCollection = (
    id: Category,
    patch: Partial<StoreContent["collections"][number]>,
    autoSave = false
  ) => {
    const next: StoreContent = {
      ...content,
      collections: content.collections.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    };
    setContent(next);
    setDirty(true);
    if (autoSave) {
      persistContent(next, `Updated ${id} collection photo`);
    }
  };

  const updateAbout = (
    patch: Partial<StoreContent["about"]>,
    autoSave = false
  ) => {
    const next: StoreContent = {
      ...content,
      about: { ...content.about, ...patch },
    };
    setContent(next);
    setDirty(true);
    if (autoSave) {
      persistContent(next, "Updated Atelier story");
    }
  };

  const updateProduct = (
    slug: string,
    patch: Partial<Product>,
    autoSave = false
  ) => {
    const next: StoreContent = {
      ...content,
      products: content.products.map((p) =>
        p.slug === slug ? { ...p, ...patch } : p
      ),
    };
    setContent(next);
    setDirty(true);
    if (autoSave) {
      persistContent(next, "Updated product");
    }
  };

  const deleteProduct = (slug: string, name: string) => {
    if (!window.confirm(`Remove "${name}" from Zinora catalog?`)) return;
    const next: StoreContent = {
      ...content,
      products: content.products.filter((p) => p.slug !== slug),
    };
    setContent(next);
    persistContent(next, `Removed ${name}`);
  };

  const handleCreateProduct = async (created: Product) => {
    const next: StoreContent = {
      ...content,
      products: [created, ...content.products],
    };
    setContent(next);
    await persistContent(next, `Added "${created.name}" to catalog`);
  };

  const updateGalleryItem = (
    id: string,
    patch: Partial<StoreContent["gallery"][number]>,
    autoSave = false
  ) => {
    const next: StoreContent = {
      ...content,
      gallery: content.gallery.map((g) =>
        g.id === id ? { ...g, ...patch } : g
      ),
    };
    setContent(next);
    setDirty(true);
    if (autoSave) {
      persistContent(next, "Updated lookbook photo");
    }
  };

  const handleAddGalleryLook = async (url: string) => {
    const next: StoreContent = {
      ...content,
      gallery: [
        {
          id: `gallery-${Date.now()}`,
          src: url,
          title: "New Zinora Look",
          caption: "Handcrafted creation from the Zinora studio.",
          slug: content.products[0]?.slug || "eko-gold-senator-kaftan",
        },
        ...content.gallery,
      ],
    };
    setContent(next);
    await persistContent(next, "Added look to Lookbook Gallery");
  };

  const removeGalleryItem = (id: string) => {
    const next: StoreContent = {
      ...content,
      gallery: content.gallery.filter((g) => g.id !== id),
    };
    setContent(next);
    persistContent(next, "Removed gallery look");
  };

  const handleResetCms = async () => {
    if (
      !window.confirm(
        "Reset Hero Slider, Collections, Products, and Gallery back to Zinora defaults?"
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", { method: "DELETE" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (res.ok) {
        const defaults = (await res.json()) as StoreContent;
        setContent(defaults);
        setDirty(false);
        showToast("Restored default Zinora storefront content");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrder = async (
    id: string,
    patch: Partial<Pick<OrderRecord, "status" | "paymentStatus">>
  ) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to update order");
        return;
      }
      const data = await res.json();
      setOps((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === id ? (data.order ?? { ...o, ...patch }) : o
        ),
      }));
      const label = [patch.status, patch.paymentStatus]
        .filter(Boolean)
        .join(" / ");
      showToast(`Order ${id} updated${label ? ` (${label})` : ""}`);
    } catch {
      showToast("Network error updating order");
    }
  };

  const handleClearDemoData = async () => {
    try {
      const res = await fetch("/api/admin/ops-reset", {
        method: "POST",
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to clear demo orders and inquiries");
        return;
      }
      const data = await res.json();
      if (data.ops) {
        setOps(data.ops);
      }
      showToast("Cleared sample demo orders and inquiries");
    } catch {
      showToast("Network error clearing demo data");
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!window.confirm(`Delete order ${id} permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/orders?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to delete order");
        return;
      }
      setOps((prev) => ({
        ...prev,
        orders: prev.orders.filter((o) => o.id !== id),
      }));
      showToast(`Order ${id} removed`);
    } catch {
      showToast("Network error deleting order");
    }
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    status: InquiryStatus
  ) => {
    try {
      const res = await fetch("/api/admin/inbox", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to update inquiry");
        return;
      }
      setOps((prev) => ({
        ...prev,
        inquiries: prev.inquiries.map((i) =>
          i.id === id ? { ...i, status } : i
        ),
      }));
      showToast(`Inquiry marked as ${status}`);
    } catch {
      showToast("Network error updating inquiry");
    }
  };

  const handleDeleteInboxItem = async (
    kind: "inquiry" | "subscriber",
    id: string
  ) => {
    try {
      const res = await fetch("/api/admin/inbox", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to remove item");
        return;
      }
      setOps((prev) => ({
        ...prev,
        inquiries:
          kind === "inquiry"
            ? prev.inquiries.filter((i) => i.id !== id)
            : prev.inquiries,
        subscribers:
          kind === "subscriber"
            ? prev.subscribers.filter((s) => s.id !== id)
            : prev.subscribers,
      }));
      showToast(
        kind === "inquiry" ? "Inquiry deleted" : "Subscriber removed"
      );
    } catch {
      showToast("Network error removing item");
    }
  };

  const handleSaveSettings = async (nextSettings: StoreSettings) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSettings),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Failed to save store settings");
        return;
      }
      const data = (await res.json()) as { settings: StoreSettings };
      setOps((prev) => ({ ...prev, settings: data.settings }));
      await refreshStoreSettings();
      showToast("Store settings, branding & rules saved live");
    } catch {
      showToast("Network error saving store settings");
    }
  };

  const openPicker = (cb: (url: string) => void) => {
    setPickerCallback(() => cb);
  };

  const activeMeta = SECTION_TITLES[tab];

  const isMoreTabActive =
    tab === "collections" ||
    tab === "gallery" ||
    tab === "inbox" ||
    tab === "settings" ||
    tab === "media";

  return (
    <div className={styles.shell}>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar} aria-label="Admin Studio Sidebar">
        <div style={{ flex: 1, overflowY: "auto", minHeight: 0, paddingRight: "2px" }}>
          <div className={styles.sidebarBrand}>
            <div className={styles.brandIcon}>
              <Image
                src={ops.settings.business.faviconUrl || "/icons/icon-192.png"}
                alt="ZINORA FITS"
                width={38}
                height={38}
                style={{ objectFit: "cover" }}
              />
            </div>
            <div>
              <div className={styles.brandTitle}>ZINORA FITS</div>
              <div className={styles.brandSub}>Admin Studio</div>
            </div>
          </div>

          <div className={styles.sidebarGroupLabel}>Operations</div>
          <nav className={styles.sideNavList}>
            <button
              type="button"
              onClick={() => setTab("overview")}
              className={`${styles.sideBtn} ${
                tab === "overview" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Overview</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("orders")}
              className={`${styles.sideBtn} ${
                tab === "orders" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Orders</span>
              {pendingOrdersCount > 0 && (
                <span className={styles.sideCount}>{pendingOrdersCount}</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab("inbox")}
              className={`${styles.sideBtn} ${
                tab === "inbox" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Inbox &amp; List</span>
              {newInboxCount > 0 && (
                <span className={styles.sideCount}>{newInboxCount}</span>
              )}
            </button>
          </nav>

          <div className={styles.sidebarGroupLabel}>Storefront CMS</div>
          <nav className={styles.sideNavList}>
            <button
              type="button"
              onClick={() => setTab("hero")}
              className={`${styles.sideBtn} ${
                tab === "hero" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Hero Slider</span>
              <span className={styles.sideCount}>
                {content.heroSlides.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("products")}
              className={`${styles.sideBtn} ${
                tab === "products" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Creations</span>
              <span className={styles.sideCount}>
                {content.products.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab("collections")}
              className={`${styles.sideBtn} ${
                tab === "collections" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Collections</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("gallery")}
              className={`${styles.sideBtn} ${
                tab === "gallery" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Lookbook</span>
              <span className={styles.sideCount}>{content.gallery.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("media")}
              className={`${styles.sideBtn} ${
                tab === "media" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Media Library</span>
              <span className={styles.sideCount}>{mediaAssets.length}</span>
            </button>
          </nav>

          <div className={styles.sidebarGroupLabel}>Configuration</div>
          <nav className={styles.sideNavList}>
            <button
              type="button"
              onClick={() => setTab("settings")}
              className={`${styles.sideBtn} ${
                tab === "settings" ? styles.sideBtnActive : ""
              }`}
            >
              <span>Store Settings</span>
            </button>
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <div
            className={`${styles.statusPill} ${
              dirty ? styles.statusUnsaved : ""
            }`}
          >
            {uploading
              ? "Uploading image..."
              : saving
                ? "Publishing..."
                : dirty
                  ? "Unsaved CMS edits"
                  : "All changes live"}
          </div>

          <Link href="/" className={styles.sideLinkBtn}>
            View Storefront
          </Link>

          <button
            type="button"
            onClick={handleResetCms}
            className={styles.sideLinkBtn}
          >
            Reset Catalog Defaults
          </button>

          <button
            type="button"
            onClick={handleLockOut}
            className={styles.dangerBtn}
            style={{ width: "100%" }}
          >
            Lock / Sign Out
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className={styles.mainCol}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <div className={styles.mobileBrandThumb}>
              <Image
                src={ops.settings.business.faviconUrl || "/icons/icon-192.png"}
                alt="ZINORA FITS"
                width={34}
                height={34}
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className={styles.topbarTitles}>
              <h1>{activeMeta.title}</h1>
              <span className={styles.topbarSub}>{activeMeta.subtitle}</span>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <button
              type="button"
              onClick={cycleCurrency}
              className={styles.currSwitch}
              title="Cycle dashboard currency preview"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => persistContent(content)}
              disabled={saving}
              className={styles.publishBtn}
            >
              {saving ? "Saving..." : "Save & Publish"}
            </button>

            <button
              type="button"
              onClick={handleLockOut}
              className={styles.lockIconBtn}
              aria-label="Lock Admin Studio"
              title="Lock & Sign Out"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="11" width="18" height="11" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </button>
          </div>
        </header>

        {dirty && (
          <div className={styles.dirtyBanner}>
            <span>Unsaved CMS edits pending publish</span>
            <button
              type="button"
              onClick={() => persistContent(content)}
            >
              Publish now
            </button>
          </div>
        )}

        <main className={styles.contentWrap}>
          {tab === "overview" && (
            <OverviewSection
              orders={ops.orders}
              products={content.products}
              heroSlides={content.heroSlides}
              inquiries={ops.inquiries}
              currency={currency}
              format={format}
              onNavigate={setTab}
            />
          )}

          {tab === "orders" && (
            <OrdersSection
              orders={ops.orders}
              format={format}
              onUpdateOrder={handleUpdateOrder}
              onDeleteOrder={handleDeleteOrder}
            />
          )}

          {tab === "hero" && (
            <HeroSliderEditor
              slides={content.heroSlides}
              onUpdateSlide={updateHeroSlide}
              onUploadFile={uploadFile}
              onPickMedia={openPicker}
            />
          )}

          {tab === "products" && (
            <CatalogSection
              products={content.products}
              format={format}
              onUpdateProduct={updateProduct}
              onDeleteProduct={deleteProduct}
              onCreateProduct={handleCreateProduct}
              onUploadFile={uploadFile}
              onPickMedia={openPicker}
            />
          )}

          {tab === "collections" && (
            <CollectionsStoryEditor
              collections={content.collections}
              about={content.about}
              onUpdateCollection={updateCollection}
              onUpdateAbout={updateAbout}
              onUploadFile={uploadFile}
              onPickMedia={openPicker}
            />
          )}

          {tab === "gallery" && (
            <LookbookEditor
              gallery={content.gallery}
              products={content.products}
              onUpdateItem={updateGalleryItem}
              onAddLook={handleAddGalleryLook}
              onRemoveLook={removeGalleryItem}
              onUploadFile={uploadFile}
              onPickMedia={openPicker}
            />
          )}

          {tab === "inbox" && (
            <InboxSection
              inquiries={ops.inquiries}
              subscribers={ops.subscribers}
              onUpdateInquiryStatus={handleUpdateInquiryStatus}
              onDeleteItem={handleDeleteInboxItem}
              onShowToast={showToast}
            />
          )}

          {tab === "settings" && (
            <SettingsSection
              key={JSON.stringify(ops.settings)}
              settings={ops.settings}
              integrations={integrations}
              onSaveSettings={handleSaveSettings}
              onClearDemoData={handleClearDemoData}
              onUploadFile={uploadFile}
              onPickMedia={openPicker}
            />
          )}

          {tab === "media" && (
            <MediaLibrarySection
              mediaAssets={mediaAssets}
              onUploadFile={uploadFile}
              onUploadedToast={() => showToast("Image added to Media Library")}
            />
          )}
        </main>
      </div>

      {/* Mobile 5-Tab Bottom App Navigation */}
      <nav className={styles.mobileNav} aria-label="Mobile Admin Navigation">
        <button
          type="button"
          onClick={() => setTab("overview")}
          className={`${styles.mNavBtn} ${
            tab === "overview" ? styles.mNavActive : ""
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          <span>Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`${styles.mNavBtn} ${
            tab === "orders" ? styles.mNavActive : ""
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" />
          </svg>
          {pendingOrdersCount > 0 && (
            <span className={styles.mNavDot}>{pendingOrdersCount}</span>
          )}
          <span>Orders</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("products")}
          className={`${styles.mNavBtn} ${
            tab === "products" ? styles.mNavActive : ""
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
          </svg>
          <span>Catalog</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("hero")}
          className={`${styles.mNavBtn} ${
            tab === "hero" ? styles.mNavActive : ""
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="2" y="4" width="20" height="14" />
            <path d="M8 20h8" />
          </svg>
          <span>Hero</span>
        </button>

        <button
          type="button"
          onClick={() => setMoreSheetOpen(true)}
          className={`${styles.mNavBtn} ${
            isMoreTabActive ? styles.mNavActive : ""
          }`}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="5" cy="12" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="19" cy="12" r="1.5" />
          </svg>
          {newInboxCount > 0 && (
            <span className={styles.mNavDot}>{newInboxCount}</span>
          )}
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Slide-Up More Modules Sheet */}
      {moreSheetOpen && (
        <div
          className={styles.sheetBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="More Admin Modules"
          onClick={() => setMoreSheetOpen(false)}
        >
          <div
            className={styles.sheetPanel}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.sheetHeader}>
              <h3 style={{ fontSize: "18px" }}>Atelier Modules</h3>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setMoreSheetOpen(false)}
              >
                Close
              </button>
            </div>

            <div className={styles.sheetList}>
              <button
                type="button"
                className={styles.sheetAction}
                onClick={() => {
                  setTab("inbox");
                  setMoreSheetOpen(false);
                }}
              >
                <span>
                  Inbox &amp; Private List ({ops.inquiries.length} /{" "}
                  {ops.subscribers.length})
                </span>
                <span>&rarr;</span>
              </button>

              <button
                type="button"
                className={styles.sheetAction}
                onClick={() => {
                  setTab("collections");
                  setMoreSheetOpen(false);
                }}
              >
                <span>Collections &amp; Brand Story</span>
                <span>&rarr;</span>
              </button>

              <button
                type="button"
                className={styles.sheetAction}
                onClick={() => {
                  setTab("gallery");
                  setMoreSheetOpen(false);
                }}
              >
                <span>Lookbook Gallery ({content.gallery.length})</span>
                <span>&rarr;</span>
              </button>

              <button
                type="button"
                className={styles.sheetAction}
                onClick={() => {
                  setTab("media");
                  setMoreSheetOpen(false);
                }}
              >
                <span>Media Library ({mediaAssets.length})</span>
                <span>&rarr;</span>
              </button>

              <button
                type="button"
                className={styles.sheetAction}
                onClick={() => {
                  setTab("settings");
                  setMoreSheetOpen(false);
                }}
              >
                <span>Store Settings, FX &amp; Promos</span>
                <span>&rarr;</span>
              </button>

              <Link
                href="/"
                className={styles.sheetAction}
                onClick={() => setMoreSheetOpen(false)}
              >
                <span>View Live Storefront</span>
                <span>&rarr;</span>
              </Link>

              <button
                type="button"
                className={styles.dangerBtn}
                style={{ width: "100%", padding: "11px 14px" }}
                onClick={() => {
                  setMoreSheetOpen(false);
                  handleLockOut();
                }}
              >
                Lock &amp; Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shared Media Library Picker Modal */}
      {pickerCallback && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Choose image from Media Library"
          onClick={() => setPickerCallback(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>Choose from Media Library</h3>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => setPickerCallback(null)}
              >
                Close
              </button>
            </div>
            <div className={styles.modalBody}>
              {mediaAssets.map((asset) => (
                <button
                  key={asset.url}
                  type="button"
                  className={styles.pickTile}
                  onClick={() => {
                    pickerCallback(asset.url);
                    setPickerCallback(null);
                  }}
                  title={asset.name}
                >
                  <Image
                    src={asset.url}
                    alt={asset.name}
                    fill
                    sizes="180px"
                    style={{ objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
