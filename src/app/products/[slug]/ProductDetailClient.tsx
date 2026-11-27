"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";
import styles from "./product.module.css";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export default function ProductDetailClient({
  product,
  related,
}: ProductDetailClientProps) {
  const { format, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [activeImage, setActiveImage] = useState(product.gallery[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[Math.min(1, product.sizes.length - 1)]
  );
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("fabric");

  const saved = isWishlisted(product.slug);

  return (
    <div className={styles.page}>
      <div className="container">
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`}>
            {product.category}
          </Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>

        <div className={styles.grid}>
          {/* Gallery */}
          <div className={styles.gallery}>
            <div className={styles.mainImage}>
              <Image
                src={activeImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 960px) 100vw, 55vw"
                style={{ objectFit: "cover" }}
              />
            </div>
            {product.gallery.length > 1 && (
              <div className={styles.thumbRow}>
                {product.gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`${styles.thumbBtn} ${
                      activeImage === img ? styles.thumbActive : ""
                    }`}
                    aria-label={`View image ${i + 1}`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} detail ${i + 1}`}
                      fill
                      sizes="82px"
                      style={{ objectFit: "cover" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className={styles.details}>
            <span className={styles.sku}>
              {product.sku} · {product.category}
            </span>
            <h1>{product.name}</h1>
            <p className={styles.subtitle}>{product.subtitle}</p>

            <div className={styles.priceRow}>
              <span className={styles.price}>{format(product.priceNGN)}</span>
              {product.compareAtPriceNGN && (
                <span className={styles.comparePrice}>
                  {format(product.compareAtPriceNGN)}
                </span>
              )}
            </div>

            {/* Color Swatches */}
            <div>
              <div className={styles.optionLabel}>
                Color: <strong>{selectedColor}</strong>
              </div>
              <div className={styles.swatches}>
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`${styles.swatchBtn} ${
                      selectedColor === c.name ? styles.swatchActive : ""
                    }`}
                    aria-label={`Select color ${c.name}`}
                    title={c.name}
                  >
                    <span
                      className={styles.swatchFill}
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className={styles.optionLabel}>
                Size: <strong>{selectedSize}</strong>
              </div>
              <div className={styles.sizes}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`${styles.sizeBtn} ${
                      selectedSize === size ? styles.sizeActive : ""
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Add to Bag */}
            <div className={styles.actionRow}>
              <div className={styles.qtyBox}>
                <button
                  type="button"
                  className={styles.qtyBtn}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className={styles.qtyVal}>{quantity}</span>
                <button
                  type="button"
                  className={styles.qtyBtn}
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                id="pdp-add-to-bag"
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() =>
                  addToCart(product, selectedColor, selectedSize, quantity)
                }
              >
                Add to Bag
              </button>

              <button
                type="button"
                className={`${styles.wishBtn} ${saved ? styles.wishActive : ""}`}
                onClick={() => toggleWishlist(product.slug, product.name)}
                aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={saved ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M12 21s-7-4.5-9.3-8.5C.8 9.1 2.7 5 6.5 5c2.1 0 3.7 1.2 4.5 2.6C11.8 6.2 13.4 5 15.5 5c3.8 0 5.7 4.1 3.8 7.5C19 16.5 12 21 12 21z" />
                </svg>
              </button>
            </div>

            <p className={styles.description}>{product.description}</p>

            {/* Accordions */}
            <div className={styles.accordion}>
              <div className={styles.accordionItem}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "fabric" ? null : "fabric"
                    )
                  }
                  aria-expanded={openAccordion === "fabric"}
                >
                  <span>Fabric &amp; Care</span>
                  <span>{openAccordion === "fabric" ? "−" : "+"}</span>
                </button>
                {openAccordion === "fabric" && (
                  <p className={styles.accordionBody}>{product.fabricAndCare}</p>
                )}
              </div>

              <div className={styles.accordionItem}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "delivery" ? null : "delivery"
                    )
                  }
                  aria-expanded={openAccordion === "delivery"}
                >
                  <span>Delivery &amp; Returns</span>
                  <span>{openAccordion === "delivery" ? "−" : "+"}</span>
                </button>
                {openAccordion === "delivery" && (
                  <p className={styles.accordionBody}>{product.deliveryInfo}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        <section className={styles.related}>
          <h2>You May Also Like</h2>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Mobile Add-to-Bag Bar */}
      <div className={styles.mobileBuyBar}>
        <div className={styles.mobileBuyMeta}>
          <span className={styles.mobileBuyPrice}>
            {format(product.priceNGN)}
          </span>
          <span className={styles.mobileBuySize}>
            {selectedColor} · Size {selectedSize}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: "12px 22px", flexShrink: 0 }}
          onClick={() =>
            addToCart(product, selectedColor, selectedSize, quantity)
          }
        >
          Add to Bag
        </button>
      </div>
    </div>
  );
}
