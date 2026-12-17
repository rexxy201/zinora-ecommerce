"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MediaAsset, StoreContent } from "@/lib/content-store";
import type { Category, Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import styles from "./admin.module.css";

interface AdminClientProps {
  initialContent: StoreContent;
  initialMedia: MediaAsset[];
}

type AdminTab = "hero" | "collections" | "products" | "gallery" | "media";

export default function AdminClient({
  initialContent,
  initialMedia,
}: AdminClientProps) {
  const { showToast, format } = useStore();
  const [content, setContent] = useState<StoreContent>(initialContent);
  const [tab, setTab] = useState<AdminTab>("hero");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(initialMedia);
  const [pickerCallback, setPickerCallback] = useState<
    ((url: string) => void) | null
  >(null);

  // New creation form state
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("women");
  const [newSubtitle, setNewSubtitle] = useState("");
  const [newPriceNGN, setNewPriceNGN] = useState("95000");
  const [newImage, setNewImage] = useState("/images/women-dress.jpg");
  const [newDescription, setNewDescription] = useState("");

  const loadMedia = async () => {
    try {
      const res = await fetch("/api/admin/media");
      if (res.ok) {
        const data = (await res.json()) as { assets: MediaAsset[] };
        setMediaAssets(data.assets);
      }
    } catch {
      // ignore
    }
  };

  const persistContent = async (next: StoreContent, successMessage?: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error("Save failed");
      const saved = (await res.json()) as StoreContent;
      setContent(saved);
      setDirty(false);
      showToast(successMessage || "Changes published to live storefront");
    } catch {
      showToast("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showToast(data.error || "Upload failed");
        return null;
      }
      await loadMedia();
      return data.url;
    } catch {
      showToast("Image upload failed");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onUploaded: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await uploadFile(file);
    if (url) onUploaded(url);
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
      persistContent(next, `Updated hero ${id}`);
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
      persistContent(next, "Updated Atelier story image");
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
      persistContent(next, "Updated product imagery");
    }
  };

  const deleteProduct = (slug: string, name: string) => {
    const next: StoreContent = {
      ...content,
      products: content.products.filter((p) => p.slug !== slug),
    };
    persistContent(next, `Removed ${name} from catalog`);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const slugBase = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slug = content.products.some((p) => p.slug === slugBase)
      ? `${slugBase}-${Date.now().toString().slice(-4)}`
      : slugBase;

    const price = Math.max(1000, Number(newPriceNGN) || 85000);
    const created: Product = {
      slug,
      sku: `ZNR-${newCategory[0].toUpperCase()}-${String(
        content.products.length + 1
      ).padStart(3, "0")}`,
      name: newName.trim(),
      category: newCategory,
      subtitle: newSubtitle.trim() || "Handcrafted in Lagos",
      priceNGN: price,
      image: newImage,
      gallery: [newImage],
      colors: [{ name: "Signature Edition", hex: "#3b2316" }],
      sizes:
        newCategory === "children"
          ? ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"]
          : ["S", "M", "L", "XL"],
      badge: "New",
      featured: true,
      description:
        newDescription.trim() ||
        "Crafted in our Lagos atelier with premium textiles and meticulous heritage tailoring.",
      fabricAndCare:
        "Premium breathable luxury fabric. Dry clean recommended.",
      deliveryInfo:
        "Lagos same-day & next-day delivery. Nationwide & worldwide DHL Express available.",
    };

    const next: StoreContent = {
      ...content,
      products: [created, ...content.products],
    };
    await persistContent(next, `Published "${created.name}" to storefront`);
    setNewName("");
    setNewSubtitle("");
    setNewDescription("");
    setShowNewProduct(false);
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
      persistContent(next, "Updated Lookbook Gallery image");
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
          caption: "Lagos Atelier Lookbook",
          slug: content.products[0]?.slug || "eko-gold-senator-kaftan",
        },
        ...content.gallery,
      ],
    };
    await persistContent(next, "Added new photo to Lookbook Gallery");
  };

  const removeGalleryItem = (id: string) => {
    const next: StoreContent = {
      ...content,
      gallery: content.gallery.filter((g) => g.id !== id),
    };
    persistContent(next, "Removed look from gallery");
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        "Reset all collections, products, and gallery images back to the default Zinora catalog?"
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", { method: "DELETE" });
      if (res.ok) {
        const defaults = (await res.json()) as StoreContent;
        setContent(defaults);
        setDirty(false);
        showToast("Restored default Zinora catalog & images");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.topBar}>
          <div>
            <div className="accent-line-left" />
            <h1>Zinora Admin Studio</h1>
            <p>
              Upload and replace any collection cover, product photo, atelier
              story image, or lookbook look. Changes publish live immediately.
            </p>
          </div>
          <div className={styles.topActions}>
            <span
              className={`${styles.statusPill} ${
                dirty ? styles.statusUnsaved : ""
              }`}
            >
              {uploading
                ? "Uploading image..."
                : saving
                  ? "Publishing..."
                  : dirty
                    ? "Unsaved text edits"
                    : "All changes live"}
            </span>
            <button
              type="button"
              onClick={() => persistContent(content)}
              disabled={saving}
              className="btn btn-primary"
              style={{ padding: "11px 22px" }}
            >
              Save &amp; Publish
            </button>
            <Link
              href="/"
              className="btn btn-outline-dark"
              style={{ padding: "10px 18px" }}
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className={styles.dangerBtn}
            >
              Reset Defaults
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "hero"}
            onClick={() => setTab("hero")}
            className={`${styles.tab} ${
              tab === "hero" ? styles.tabActive : ""
            }`}
          >
            Hero Slider ({content.heroSlides.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "collections"}
            onClick={() => setTab("collections")}
            className={`${styles.tab} ${
              tab === "collections" ? styles.tabActive : ""
            }`}
          >
            Collections &amp; Story ({content.collections.length + 1})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "products"}
            onClick={() => setTab("products")}
            className={`${styles.tab} ${
              tab === "products" ? styles.tabActive : ""
            }`}
          >
            Zinora Creations ({content.products.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "gallery"}
            onClick={() => setTab("gallery")}
            className={`${styles.tab} ${
              tab === "gallery" ? styles.tabActive : ""
            }`}
          >
            Lookbook Gallery ({content.gallery.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "media"}
            onClick={() => setTab("media")}
            className={`${styles.tab} ${
              tab === "media" ? styles.tabActive : ""
            }`}
          >
            Media Library ({mediaAssets.length})
          </button>
        </div>

        {/* TAB 0: HERO SLIDER (3 SLIDES) */}
        {tab === "hero" && (
          <>
            <h2 className={styles.sectionTitle}>
              Editorial Hero Slider (3 Auto-Playing Picture Slides)
            </h2>
            <div className={styles.cardGrid}>
              {content.heroSlides.map((slide, idx) => (
                <div key={slide.id} className={styles.card}>
                  <div className={styles.cardMedia}>
                    <Image
                      src={slide.image}
                      alt={`${slide.titleMain} ${slide.titleAccent}`}
                      fill
                      sizes="380px"
                      style={{ objectFit: "cover", objectPosition: "center 22%" }}
                    />
                  </div>
                  <div className={styles.cardBody}>
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "var(--accent)",
                      }}
                    >
                      Slide 0{idx + 1}
                    </div>

                    <div className={styles.uploadRow}>
                      <label className={styles.uploadBtn}>
                        Replace Slide Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={(e) =>
                            handleFileChange(e, (url) =>
                              updateHeroSlide(slide.id, { image: url }, true)
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() =>
                          setPickerCallback(() => (url: string) => {
                            updateHeroSlide(slide.id, { image: url }, true);
                          })
                        }
                      >
                        From Library
                      </button>
                    </div>

                    <div className={styles.field}>
                      <label>Eyebrow</label>
                      <input
                        type="text"
                        value={slide.eyebrow}
                        onChange={(e) =>
                          updateHeroSlide(slide.id, { eyebrow: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.field}>
                        <label>Headline Main</label>
                        <input
                          type="text"
                          value={slide.titleMain}
                          onChange={(e) =>
                            updateHeroSlide(slide.id, {
                              titleMain: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Headline Accent</label>
                        <input
                          type="text"
                          value={slide.titleAccent}
                          onChange={(e) =>
                            updateHeroSlide(slide.id, {
                              titleAccent: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.field}>
                      <label>Tagline</label>
                      <input
                        type="text"
                        value={slide.tagline}
                        onChange={(e) =>
                          updateHeroSlide(slide.id, { tagline: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.field}>
                      <label>Description</label>
                      <textarea
                        value={slide.description}
                        onChange={(e) =>
                          updateHeroSlide(slide.id, {
                            description: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.field}>
                        <label>Primary CTA Label</label>
                        <input
                          type="text"
                          value={slide.primaryCtaLabel}
                          onChange={(e) =>
                            updateHeroSlide(slide.id, {
                              primaryCtaLabel: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Primary CTA Link</label>
                        <input
                          type="text"
                          value={slide.primaryCtaHref}
                          onChange={(e) =>
                            updateHeroSlide(slide.id, {
                              primaryCtaHref: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.formRow}>
                      <div className={styles.field}>
                        <label>Secondary CTA Label</label>
                        <input
                          type="text"
                          value={slide.secondaryCtaLabel}
                          onChange={(e) =>
                            updateHeroSlide(slide.id, {
                              secondaryCtaLabel: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Secondary CTA Link</label>
                        <input
                          type="text"
                          value={slide.secondaryCtaHref}
                          onChange={(e) =>
                            updateHeroSlide(slide.id, {
                              secondaryCtaHref: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 1: COLLECTIONS & STORY */}
        {tab === "collections" && (
          <>
            <h2 className={styles.sectionTitle}>Collection Cover Photos</h2>
            <div className={styles.cardGrid}>
              {content.collections.map((col) => (
                <div key={col.id} className={styles.card}>
                  <div className={styles.cardMedia}>
                    <Image
                      src={col.image}
                      alt={col.title}
                      fill
                      sizes="380px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.uploadRow}>
                      <label className={styles.uploadBtn}>
                        Replace Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={(e) =>
                            handleFileChange(e, (url) =>
                              updateCollection(col.id, { image: url }, true)
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() =>
                          setPickerCallback(() => (url: string) => {
                            updateCollection(col.id, { image: url }, true);
                          })
                        }
                      >
                        From Library
                      </button>
                    </div>

                    <div className={styles.field}>
                      <label>Collection Title</label>
                      <input
                        type="text"
                        value={col.title}
                        onChange={(e) =>
                          updateCollection(col.id, { title: e.target.value })
                        }
                      />
                    </div>
                    <div className={styles.field}>
                      <label>Subtitle</label>
                      <input
                        type="text"
                        value={col.subtitle}
                        onChange={(e) =>
                          updateCollection(col.id, { subtitle: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h2 className={styles.sectionTitle}>
              Brand Story / Atelier Section
            </h2>
            <div className={styles.aboutPanel}>
              <div>
                <div className={styles.cardMedia} style={{ borderRadius: 8 }}>
                  <Image
                    src={content.about.image}
                    alt={content.about.title}
                    fill
                    sizes="320px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
                <div className={styles.uploadRow} style={{ marginTop: 12 }}>
                  <label className={styles.uploadBtn}>
                    Replace Atelier Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) =>
                        handleFileChange(e, (url) =>
                          updateAbout({ image: url }, true)
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      setPickerCallback(() => (url: string) => {
                        updateAbout({ image: url }, true);
                      })
                    }
                  >
                    Library
                  </button>
                </div>
              </div>

              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                <div className={styles.field}>
                  <label>Section Heading</label>
                  <input
                    type="text"
                    value={content.about.title}
                    onChange={(e) => updateAbout({ title: e.target.value })}
                  />
                </div>
                <div className={styles.field}>
                  <label>Paragraph 1</label>
                  <textarea
                    value={content.about.paragraph1}
                    onChange={(e) =>
                      updateAbout({ paragraph1: e.target.value })
                    }
                  />
                </div>
                <div className={styles.field}>
                  <label>Paragraph 2</label>
                  <textarea
                    value={content.about.paragraph2}
                    onChange={(e) =>
                      updateAbout({ paragraph2: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: PRODUCTS / ZINORA CREATIONS */}
        {tab === "products" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <h2 className={styles.sectionTitle} style={{ marginBottom: 0 }}>
                All Zinora Creations
              </h2>
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: "11px 22px" }}
                onClick={() => setShowNewProduct((v) => !v)}
              >
                {showNewProduct ? "Cancel" : "+ Upload New Creation"}
              </button>
            </div>

            {showNewProduct && (
              <form onSubmit={handleCreateProduct} className={styles.newPanel}>
                <h3 style={{ fontSize: 22 }}>Add New Zinora Creation</h3>
                <div className={styles.newPanelGrid}>
                  <div className={styles.field}>
                    <label>Creation Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Victoria Island Gold Agbada"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>
                  <div className={styles.field}>
                    <label>Collection</label>
                    <select
                      value={newCategory}
                      onChange={(e) =>
                        setNewCategory(e.target.value as Category)
                      }
                    >
                      <option value="women">Women</option>
                      <option value="men">Men</option>
                      <option value="children">Children</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label>Price (NGN ₦)</label>
                    <input
                      type="number"
                      min={1000}
                      step={500}
                      required
                      value={newPriceNGN}
                      onChange={(e) => setNewPriceNGN(e.target.value)}
                    />
                  </div>
                  <div className={styles.field}>
                    <label>Short Subtitle</label>
                    <input
                      type="text"
                      placeholder="e.g. Hand-Embroidered Silk Blend"
                      value={newSubtitle}
                      onChange={(e) => setNewSubtitle(e.target.value)}
                    />
                  </div>
                  <div className={styles.field}>
                    <label>Creation Photo</label>
                    <div className={styles.uploadRow}>
                      <label className={styles.uploadBtn}>
                        Upload Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={(e) =>
                            handleFileChange(e, (url) => setNewImage(url))
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() =>
                          setPickerCallback(() => (url: string) => {
                            setNewImage(url);
                          })
                        }
                      >
                        Library
                      </button>
                    </div>
                  </div>
                  <div className={styles.field}>
                    <label>Preview</label>
                    <div className={styles.miniThumb}>
                      <Image
                        src={newImage}
                        alt="New creation preview"
                        fill
                        sizes="60px"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                  </div>
                </div>
                <div className={styles.field} style={{ marginTop: 14 }}>
                  <label>Description</label>
                  <textarea
                    placeholder="Describe the craftsmanship, fabric, and fit..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                </div>
                <div style={{ marginTop: 16 }}>
                  <button type="submit" className="btn btn-primary">
                    Publish Creation
                  </button>
                </div>
              </form>
            )}

            <div className={styles.cardGrid}>
              {content.products.map((product) => (
                <div key={product.slug} className={styles.card}>
                  <div className={styles.cardMedia}>
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="380px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.uploadRow}>
                      <label className={styles.uploadBtn}>
                        Replace Main Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={(e) =>
                            handleFileChange(e, (url) => {
                              const nextGallery = [
                                url,
                                ...product.gallery.filter(
                                  (g) => g !== product.image && g !== url
                                ),
                              ];
                              updateProduct(
                                product.slug,
                                { image: url, gallery: nextGallery },
                                true
                              );
                            })
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() =>
                          setPickerCallback(() => (url: string) => {
                            const nextGallery = [
                              url,
                              ...product.gallery.filter(
                                (g) => g !== product.image && g !== url
                              ),
                            ];
                            updateProduct(
                              product.slug,
                              { image: url, gallery: nextGallery },
                              true
                            );
                          })
                        }
                      >
                        Library
                      </button>
                    </div>

                    <div className={styles.field}>
                      <label>Name</label>
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) =>
                          updateProduct(product.slug, { name: e.target.value })
                        }
                      />
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 10,
                      }}
                    >
                      <div className={styles.field}>
                        <label>Price (NGN)</label>
                        <input
                          type="number"
                          value={product.priceNGN}
                          onChange={(e) =>
                            updateProduct(product.slug, {
                              priceNGN: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Collection</label>
                        <select
                          value={product.category}
                          onChange={(e) =>
                            updateProduct(product.slug, {
                              category: e.target.value as Category,
                            })
                          }
                        >
                          <option value="men">Men</option>
                          <option value="women">Women</option>
                          <option value="children">Children</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      Live display: <strong>{format(product.priceNGN)}</strong>
                    </div>

                    {/* Additional Gallery Photos */}
                    <div className={styles.field}>
                      <label>Gallery Photos ({product.gallery.length})</label>
                      <div className={styles.galleryThumbs}>
                        {product.gallery.map((img, i) => (
                          <div key={img + i} className={styles.miniThumb}>
                            <Image
                              src={img}
                              alt={`${product.name} gallery ${i + 1}`}
                              fill
                              sizes="54px"
                              style={{ objectFit: "cover" }}
                            />
                            {product.gallery.length > 1 && (
                              <button
                                type="button"
                                className={styles.miniRemove}
                                aria-label="Remove gallery photo"
                                onClick={() => {
                                  const filtered = product.gallery.filter(
                                    (_, idx) => idx !== i
                                  );
                                  updateProduct(
                                    product.slug,
                                    {
                                      gallery: filtered,
                                      image: filtered[0] || product.image,
                                    },
                                    true
                                  );
                                }}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        ))}
                        <label
                          className={styles.secondaryBtn}
                          style={{ position: "relative", cursor: "pointer" }}
                        >
                          + Photo
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            style={{
                              position: "absolute",
                              inset: 0,
                              opacity: 0,
                              cursor: "pointer",
                            }}
                            onChange={(e) =>
                              handleFileChange(e, (url) =>
                                updateProduct(
                                  product.slug,
                                  { gallery: [...product.gallery, url] },
                                  true
                                )
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: "auto",
                        paddingTop: 8,
                        borderTop: "1px solid var(--border)",
                      }}
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        style={{
                          fontSize: 12,
                          textDecoration: "underline",
                          color: "var(--ink)",
                        }}
                      >
                        View Page →
                      </Link>
                      <button
                        type="button"
                        className={styles.dangerBtn}
                        onClick={() =>
                          deleteProduct(product.slug, product.name)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 3: LOOKBOOK GALLERY */}
        {tab === "gallery" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <h2 className={styles.sectionTitle} style={{ marginBottom: 0 }}>
                Lookbook Gallery Photos
              </h2>
              <label
                className="btn btn-primary"
                style={{
                  position: "relative",
                  padding: "11px 22px",
                  cursor: "pointer",
                }}
              >
                + Upload New Look
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0,
                    cursor: "pointer",
                  }}
                  onChange={(e) =>
                    handleFileChange(e, (url) => handleAddGalleryLook(url))
                  }
                />
              </label>
            </div>

            <div className={styles.cardGrid}>
              {content.gallery.map((item) => (
                <div key={item.id} className={styles.card}>
                  <div className={styles.cardMedia}>
                    <Image
                      src={item.src}
                      alt={item.title}
                      fill
                      sizes="380px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.uploadRow}>
                      <label className={styles.uploadBtn}>
                        Replace Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={(e) =>
                            handleFileChange(e, (url) =>
                              updateGalleryItem(item.id, { src: url }, true)
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className={styles.secondaryBtn}
                        onClick={() =>
                          setPickerCallback(() => (url: string) => {
                            updateGalleryItem(item.id, { src: url }, true);
                          })
                        }
                      >
                        Library
                      </button>
                    </div>
                    <div className={styles.field}>
                      <label>Look Title</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateGalleryItem(item.id, { title: e.target.value })
                        }
                      />
                    </div>
                    <div className={styles.field}>
                      <label>Caption</label>
                      <input
                        type="text"
                        value={item.caption}
                        onChange={(e) =>
                          updateGalleryItem(item.id, {
                            caption: e.target.value,
                          })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className={styles.dangerBtn}
                      onClick={() => removeGalleryItem(item.id)}
                    >
                      Remove Look
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 4: MEDIA LIBRARY */}
        {tab === "media" && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <h2 className={styles.sectionTitle} style={{ marginBottom: 0 }}>
                Uploaded &amp; Studio Assets
              </h2>
              <label
                className="btn btn-primary"
                style={{
                  position: "relative",
                  padding: "11px 22px",
                  cursor: "pointer",
                }}
              >
                + Upload Image to Library
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0,
                    cursor: "pointer",
                  }}
                  onChange={(e) =>
                    handleFileChange(e, () =>
                      showToast("Image added to Media Library")
                    )
                  }
                />
              </label>
            </div>

            <div className={styles.mediaGrid}>
              {mediaAssets.map((asset) => (
                <div key={asset.url} className={styles.mediaItem}>
                  <div className={styles.mediaThumb}>
                    <Image
                      src={asset.url}
                      alt={asset.name}
                      fill
                      sizes="220px"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <div className={styles.mediaMeta}>
                    <span className={styles.mediaName} title={asset.name}>
                      {asset.name}
                    </span>
                    <span>
                      {asset.source === "uploaded"
                        ? "Uploaded Creation"
                        : "Default Studio"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Media Library Picker Modal */}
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
