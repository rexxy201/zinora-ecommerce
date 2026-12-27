"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Category, Product } from "@/data/products";
import styles from "../admin.module.css";

interface NewProductFormState {
  name: string;
  category: Category;
  subtitle: string;
  priceNGN: string;
  stockCount: string;
  badge: "" | "New" | "Bestseller" | "Limited";
  sizes: string;
  description: string;
  image: string;
}

interface CatalogSectionProps {
  products: Product[];
  format: (amountNGN: number) => string;
  onUpdateProduct: (
    slug: string,
    patch: Partial<Product>,
    autoSave?: boolean
  ) => void;
  onDeleteProduct: (slug: string, name: string) => void;
  onCreateProduct: (product: Product) => Promise<void>;
  onUploadFile: (file: File) => Promise<string | null>;
  onPickMedia: (callback: (url: string) => void) => void;
}

export default function CatalogSection({
  products,
  format,
  onUpdateProduct,
  onDeleteProduct,
  onCreateProduct,
  onUploadFile,
  onPickMedia,
}: CatalogSectionProps) {
  const [filterCat, setFilterCat] = useState<
    "all" | Category | "low-stock"
  >("all");
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [newForm, setNewForm] = useState<NewProductFormState>({
    name: "",
    category: "women",
    subtitle: "",
    priceNGN: "95000",
    stockCount: "12",
    badge: "New",
    sizes: "S, M, L, XL",
    description: "",
    image: "/images/women-dress.jpg",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCat === "low-stock") {
        const isLow =
          p.inStock === false ||
          (typeof p.stockCount === "number" && p.stockCount <= 3);
        if (!isLow) return false;
      } else if (filterCat !== "all" && p.category !== filterCat) {
        return false;
      }

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
      );
    });
  }, [products, filterCat, query]);

  const handleSubmitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newForm.name.trim();
    if (!title) return;

    const baseSlug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `piece-${Date.now().toString(36)}`;
    const uniqueSlug = products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const sizesList = newForm.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedStock = Math.max(0, Number(newForm.stockCount) || 0);
    const catPrefix = `ZNR-${newForm.category[0].toUpperCase()}-`;
    let seq = products.length + 1;
    let uniqueSku = `${catPrefix}${String(seq).padStart(3, "0")}`;
    while (products.some((p) => p.sku === uniqueSku)) {
      seq += 1;
      uniqueSku = `${catPrefix}${String(seq).padStart(3, "0")}`;
    }

    const created: Product = {
      slug: uniqueSlug,
      sku: uniqueSku,
      name: title,
      category: newForm.category,
      subtitle: newForm.subtitle.trim() || "Handcrafted in Lagos Atelier",
      priceNGN: Math.max(1000, Number(newForm.priceNGN) || 85000),
      image: newForm.image,
      gallery: [newForm.image],
      colors: [
        { name: "Royal Purple", hex: "#6d28d9" },
        { name: "Deep Obsidian", hex: "#141414" },
      ],
      sizes: sizesList.length > 0 ? sizesList : ["S", "M", "L", "XL"],
      badge: newForm.badge || undefined,
      featured: true,
      stockCount: parsedStock,
      inStock: parsedStock > 0,
      description:
        newForm.description.trim() ||
        "Elevated Nigerian tailoring crafted to order in Lagos.",
      fabricAndCare: "Premium West African weave. Dry clean or gentle wash.",
      deliveryInfo: "Same-day dispatch in Lagos · 3–7 days international DHL.",
    };

    await onCreateProduct(created);
    setShowCreate(false);
    setNewForm({
      name: "",
      category: "women",
      subtitle: "",
      priceNGN: "95000",
      stockCount: "12",
      badge: "New",
      sizes: "S, M, L, XL",
      description: "",
      image: "/images/women-dress.jpg",
    });
  };

  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Creations &amp; Inventory</span>
          <h2 className={styles.sectionHeading}>
            Zinora Catalog ({products.length})
          </h2>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreate((s) => !s)}
        >
          {showCreate ? "Close Form" : "+ Add New Creation"}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleSubmitNew} className={styles.newPanel}>
          <h3 style={{ fontSize: "20px" }}>Add New Zinora Creation</h3>
          <div className={styles.newGrid}>
            <div className={styles.field}>
              <label>Creation Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Victoria Amethyst Kaftan"
                value={newForm.name}
                onChange={(e) =>
                  setNewForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>

            <div className={styles.field}>
              <label>Collection</label>
              <select
                value={newForm.category}
                onChange={(e) =>
                  setNewForm((f) => ({
                    ...f,
                    category: e.target.value as Category,
                  }))
                }
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="children">Children</option>
              </select>
            </div>

            <div className={styles.field}>
              <label>Price (NGN ₦)</label>
              <input
                type="number"
                required
                min={1000}
                value={newForm.priceNGN}
                onChange={(e) =>
                  setNewForm((f) => ({ ...f, priceNGN: e.target.value }))
                }
              />
            </div>

            <div className={styles.field}>
              <label>Initial Stock</label>
              <input
                type="number"
                min={0}
                value={newForm.stockCount}
                onChange={(e) =>
                  setNewForm((f) => ({ ...f, stockCount: e.target.value }))
                }
              />
            </div>

            <div className={styles.field}>
              <label>Badge</label>
              <select
                value={newForm.badge}
                onChange={(e) =>
                  setNewForm((f) => ({
                    ...f,
                    badge: e.target.value as NewProductFormState["badge"],
                  }))
                }
              >
                <option value="New">New</option>
                <option value="Bestseller">Bestseller</option>
                <option value="Limited">Limited</option>
                <option value="">None</option>
              </select>
            </div>

            <div className={styles.field}>
              <label>Sizes (comma-separated)</label>
              <input
                type="text"
                value={newForm.sizes}
                onChange={(e) =>
                  setNewForm((f) => ({ ...f, sizes: e.target.value }))
                }
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.field}>
              <label>Short Subtitle</label>
              <input
                type="text"
                placeholder="Handwoven Silk Blend"
                value={newForm.subtitle}
                onChange={(e) =>
                  setNewForm((f) => ({ ...f, subtitle: e.target.value }))
                }
              />
            </div>

            <div className={styles.field}>
              <label>Cover Photo</label>
              <div className={styles.uploadRow}>
                <label className={styles.uploadBtn}>
                  Upload Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      const url = await onUploadFile(file);
                      if (url) setNewForm((f) => ({ ...f, image: url }));
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    onPickMedia((url) =>
                      setNewForm((f) => ({ ...f, image: url }))
                    )
                  }
                >
                  From Library
                </button>
              </div>
            </div>
          </div>

          <div className={styles.field}>
            <label>Description</label>
            <textarea
              placeholder="Cut, craftsmanship, and fabric notes..."
              value={newForm.description}
              onChange={(e) =>
                setNewForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button type="submit" className="btn btn-primary">
              Publish New Creation
            </button>
          </div>
        </form>
      )}

      <div className={styles.filterRow}>
        <div className={styles.pills} role="tablist">
          {(
            [
              { id: "all", label: "All" },
              { id: "men", label: "Men" },
              { id: "women", label: "Women" },
              { id: "children", label: "Children" },
              { id: "low-stock", label: "Low / Sold Out" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filterCat === f.id}
              onClick={() => setFilterCat(f.id)}
              className={`${styles.pill} ${
                filterCat === f.id ? styles.pillActive : ""
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search piece title or SKU..."
          className={styles.searchInput}
        />
      </div>

      <div className={styles.cardGrid}>
        {filtered.map((product) => {
          const isOut =
            product.inStock === false || product.stockCount === 0;
          return (
            <div key={product.slug} className={styles.card}>
              <div className={styles.cardMediaWide}>
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="380px"
                  style={{ objectFit: "cover", objectPosition: "center 20%" }}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProduct(
                      product.slug,
                      { featured: !product.featured },
                      true
                    )
                  }
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    zIndex: 2,
                    padding: "4px 9px",
                    border: "1px solid var(--border)",
                    background: product.featured
                      ? "var(--accent)"
                      : "var(--white)",
                    color: product.featured ? "var(--white)" : "var(--ink)",
                    fontSize: "10px",
                    fontWeight: 600,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                  }}
                >
                  {product.featured ? "Featured" : "Standard"}
                </button>
              </div>

              <div className={styles.cardBody}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "11px",
                    color: "var(--muted)",
                  }}
                >
                  <span>{product.sku}</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: isOut ? "var(--danger)" : "var(--success)",
                    }}
                  >
                    {isOut
                      ? "Sold Out"
                      : typeof product.stockCount === "number"
                        ? `${product.stockCount} in stock`
                        : "In Stock (Made to Order)"}
                  </span>
                </div>

                <div className={styles.uploadRow}>
                  <label className={styles.uploadBtn}>
                    Replace Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        const url = await onUploadFile(file);
                        if (url) {
                          onUpdateProduct(
                            product.slug,
                            {
                              image: url,
                              gallery: [
                                url,
                                ...product.gallery.filter((g) => g !== url),
                              ],
                            },
                            true
                          );
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      onPickMedia((url) =>
                        onUpdateProduct(
                          product.slug,
                          {
                            image: url,
                            gallery: [
                              url,
                              ...product.gallery.filter((g) => g !== url),
                            ],
                          },
                          true
                        )
                      )
                    }
                  >
                    From Library
                  </button>
                </div>

                <div className={styles.field}>
                  <label>Name</label>
                  <input
                    type="text"
                    value={product.name}
                    onChange={(e) =>
                      onUpdateProduct(product.slug, { name: e.target.value })
                    }
                  />
                </div>

                <div className={styles.field}>
                  <label>Subtitle</label>
                  <input
                    type="text"
                    value={product.subtitle}
                    onChange={(e) =>
                      onUpdateProduct(product.slug, {
                        subtitle: e.target.value,
                      })
                    }
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.field}>
                    <label>Price (NGN)</label>
                    <input
                      type="number"
                      min={1000}
                      value={product.priceNGN}
                      onChange={(e) =>
                        onUpdateProduct(product.slug, {
                          priceNGN: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div className={styles.field}>
                    <label>Compare At (NGN)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Optional"
                      value={product.compareAtPriceNGN ?? ""}
                      onChange={(e) =>
                        onUpdateProduct(product.slug, {
                          compareAtPriceNGN: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        })
                      }
                    />
                  </div>
                </div>

                <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                  Live display: <strong>{format(product.priceNGN)}</strong>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.field}>
                    <label>Collection</label>
                    <select
                      value={product.category}
                      onChange={(e) =>
                        onUpdateProduct(product.slug, {
                          category: e.target.value as Category,
                        })
                      }
                    >
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                      <option value="children">Children</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label>Badge</label>
                    <select
                      value={product.badge ?? ""}
                      onChange={(e) =>
                        onUpdateProduct(product.slug, {
                          badge: (e.target.value || undefined) as Product["badge"],
                        })
                      }
                    >
                      <option value="">None</option>
                      <option value="New">New</option>
                      <option value="Bestseller">Bestseller</option>
                      <option value="Limited">Limited</option>
                    </select>
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.field}>
                    <label>Stock Qty</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Unlimited"
                      value={product.stockCount ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const count = raw === "" ? undefined : Math.max(0, Number(raw));
                        onUpdateProduct(product.slug, {
                          stockCount: count,
                          inStock: count === undefined ? product.inStock : count > 0,
                        });
                      }}
                    />
                  </div>
                  <div className={styles.field}>
                    <label>Availability</label>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() =>
                        onUpdateProduct(
                          product.slug,
                          isOut
                            ? {
                                inStock: true,
                                stockCount:
                                  product.stockCount === 0
                                    ? 10
                                    : product.stockCount,
                              }
                            : { inStock: false, stockCount: 0 },
                          true
                        )
                      }
                      style={{
                        borderColor: isOut
                          ? "var(--danger)"
                          : "var(--accent)",
                        color: isOut ? "var(--danger)" : "var(--accent)",
                      }}
                    >
                      {isOut ? "Mark In Stock" : "Mark Sold Out"}
                    </button>
                  </div>
                </div>

                <div className={styles.field}>
                  <label>Sizes (comma-separated)</label>
                  <input
                    type="text"
                    value={product.sizes.join(", ")}
                    onChange={(e) =>
                      onUpdateProduct(product.slug, {
                        sizes: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>

                {/* Color Swatches Editor */}
                <div className={styles.field}>
                  <label>Color Swatches ({product.colors.length})</label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {product.colors.map((c, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <input
                          type="color"
                          value={c.hex}
                          aria-label={`Color hex for ${c.name}`}
                          onChange={(e) => {
                            const nextColors = product.colors.map((item, i) =>
                              i === idx ? { ...item, hex: e.target.value } : item
                            );
                            onUpdateProduct(product.slug, {
                              colors: nextColors,
                            });
                          }}
                          style={{
                            width: "36px",
                            height: "34px",
                            padding: "2px",
                            flexShrink: 0,
                          }}
                        />
                        <input
                          type="text"
                          value={c.name}
                          placeholder="Color name"
                          onChange={(e) => {
                            const nextColors = product.colors.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item
                            );
                            onUpdateProduct(product.slug, {
                              colors: nextColors,
                            });
                          }}
                        />
                        {product.colors.length > 1 && (
                          <button
                            type="button"
                            className={styles.secondaryBtn}
                            aria-label={`Remove ${c.name}`}
                            onClick={() =>
                              onUpdateProduct(product.slug, {
                                colors: product.colors.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                          >
                            &times;
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() =>
                        onUpdateProduct(product.slug, {
                          colors: [
                            ...product.colors,
                            { name: "Royal Purple", hex: "#6d28d9" },
                          ],
                        })
                      }
                      style={{ alignSelf: "flex-start" }}
                    >
                      + Add Color
                    </button>
                  </div>
                </div>

                {/* Collapsible Description, Fabric & Delivery Copy */}
                <details
                  style={{
                    border: "1px solid var(--border)",
                    background: "var(--surface)",
                    padding: "8px 10px",
                  }}
                >
                  <summary
                    style={{
                      cursor: "pointer",
                      fontSize: "11px",
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--ink)",
                    }}
                  >
                    Description, Fabric &amp; Delivery Copy
                  </summary>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "10px",
                    }}
                  >
                    <div className={styles.field}>
                      <label>Description</label>
                      <textarea
                        value={product.description}
                        onChange={(e) =>
                          onUpdateProduct(product.slug, {
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className={styles.field}>
                      <label>Fabric &amp; Care</label>
                      <textarea
                        value={product.fabricAndCare}
                        onChange={(e) =>
                          onUpdateProduct(product.slug, {
                            fabricAndCare: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className={styles.field}>
                      <label>Delivery Info</label>
                      <input
                        type="text"
                        value={product.deliveryInfo}
                        onChange={(e) =>
                          onUpdateProduct(product.slug, {
                            deliveryInfo: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </details>

                <div className={styles.field}>
                  <label>Gallery Photos ({product.gallery.length})</label>
                  <div className={styles.galleryThumbs}>
                    {product.gallery.map((img, i) => (
                      <div key={`${img}-${i}`} className={styles.miniThumb}>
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
                              const filteredGallery = product.gallery.filter(
                                (_, idx) => idx !== i
                              );
                              onUpdateProduct(
                                product.slug,
                                {
                                  gallery: filteredGallery,
                                  image: filteredGallery[0] || product.image,
                                },
                                true
                              );
                            }}
                          >
                            &times;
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
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          const url = await onUploadFile(file);
                          if (url) {
                            onUpdateProduct(
                              product.slug,
                              { gallery: [...product.gallery, url] },
                              true
                            );
                          }
                        }}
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
                    paddingTop: "10px",
                    borderTop: "1px solid var(--border)",
                  }}
                >
                  <Link
                    href={`/products/${product.slug}`}
                    style={{
                      fontSize: "12px",
                      textDecoration: "underline",
                      color: "var(--ink)",
                    }}
                  >
                    View Page &rarr;
                  </Link>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    onClick={() => onDeleteProduct(product.slug, product.name)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
