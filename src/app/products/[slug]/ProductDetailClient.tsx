"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";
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
  const { addToCart, toggleWishlist, isWishlisted, format } = useStore();
  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.image];

  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Default"
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[1] || product.sizes[0] || "M"
  );
  const [quantity, setQuantity] = useState(1);
  const [openSection, setOpenSection] = useState<"fabric" | "delivery" | null>(
    "fabric"
  );

  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const wishlisted = isWishlisted(product.slug);
  const isOutOfStock = product.inStock === false || product.stockCount === 0;
  const lowStock =
    !isOutOfStock &&
    typeof product.stockCount === "number" &&
    product.stockCount > 0 &&
    product.stockCount <= 3
      ? product.stockCount
      : null;

  const handleMobileScroll = () => {
    const el = mobileTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(idx, images.length - 1));
    if (clamped !== activeImage) {
      setActiveImage(clamped);
    }
  };

  const scrollToSlide = (idx: number) => {
    setActiveImage(idx);
    const el = mobileTrackRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
    }
  };

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedColor, selectedSize, quantity);
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/shop">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`}>
            {product.category}
          </Link>
          <span>/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className={styles.grid}>
          {/* Media Gallery: Swipe carousel on mobile, click thumbnails on desktop */}
          <div className={styles.gallery}>
            {/* Mobile horizontal continuous snap swipe gallery */}
            <div className={styles.mobileSwipeGallery}>
              <div
                ref={mobileTrackRef}
                onScroll={handleMobileScroll}
                className={`${styles.mobileSwipeTrack} no-scrollbar`}
                aria-label={`${product.name} gallery`}
              >
                {images.map((src, i) => (
                  <div key={`${src}-${i}`} className={styles.mobileSlide}>
                    <Image
                      src={src}
                      alt={`${product.name} view ${i + 1}`}
                      fill
                      fetchPriority={i === 0 ? "high" : undefined}
                      sizes="100vw"
                      style={{ objectFit: "cover", objectPosition: "center 20%" }}
                    />
                  </div>
                ))}
              </div>

              {images.length > 1 && (
                <div className={styles.mobileDots}>
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => scrollToSlide(i)}
                      aria-label={`View image ${i + 1}`}
                      className={`${styles.mobileDot} ${
                        activeImage === i ? styles.mobileDotActive : ""
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Desktop gallery */}
            <div className={styles.desktopGallery}>
              <div className={styles.mainImage}>
                <Image
                  src={images[activeImage] || product.image}
                  alt={product.name}
                  fill
                  fetchPriority="high"
                  sizes="48vw"
                  style={{ objectFit: "cover", objectPosition: "center 20%" }}
                />
              </div>

              {images.length > 1 && (
                <div className={styles.thumbRow}>
                  {images.map((src, i) => (
                    <button
                      key={`${src}-thumb-${i}`}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`${styles.thumbBtn} ${
                        activeImage === i ? styles.thumbActive : ""
                      }`}
                      aria-label={`Select thumbnail ${i + 1}`}
                    >
                      <Image
                        src={src}
                        alt={`${product.name} thumbnail ${i + 1}`}
                        fill
                        sizes="88px"
                        style={{ objectFit: "cover" }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className={styles.details}>
            <div className={styles.metaTop}>
              <span className={styles.sku}>{product.sku}</span>
              {isOutOfStock ? (
                <span className={styles.badge}>Sold Out</span>
              ) : (
                product.badge && (
                  <span className={styles.badge}>{product.badge}</span>
                )
              )}
              {lowStock && (
                <span className={styles.badge}>Only {lowStock} left</span>
              )}
            </div>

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

            {/* Color Selection */}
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
                    aria-label={c.name}
                    title={c.name}
                    className={`${styles.swatchBtn} ${
                      selectedColor === c.name ? styles.swatchActive : ""
                    }`}
                  >
                    <span
                      className={styles.swatchFill}
                      style={{ backgroundColor: c.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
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

            {/* Actions */}
            <div className={styles.actionRow}>
              <div className={styles.qtyBox}>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className={styles.qtyBtn}
                  aria-label="Decrease quantity"
                >
                  &minus;
                </button>
                <span className={styles.qtyVal}>{quantity}</span>
                <button
                  type="button"
                  onClick={() => {
                    const maxQty =
                      typeof product.stockCount === "number" &&
                      product.stockCount > 0
                        ? Math.min(50, product.stockCount)
                        : 50;
                    setQuantity((q) => Math.min(maxQty, q + 1));
                  }}
                  disabled={
                    typeof product.stockCount === "number" &&
                    product.stockCount > 0
                      ? quantity >= Math.min(50, product.stockCount)
                      : quantity >= 50
                  }
                  className={styles.qtyBtn}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock}
                className="btn btn-primary"
                style={{
                  flex: 1,
                  opacity: isOutOfStock ? 0.5 : 1,
                  cursor: isOutOfStock ? "not-allowed" : "pointer",
                }}
              >
                {isOutOfStock ? "Sold Out" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.slug, product.name)}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                aria-pressed={wishlisted}
                className={`${styles.wishBtn} ${
                  wishlisted ? styles.wishActive : ""
                }`}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={wishlisted ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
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
                  aria-expanded={openSection === "fabric"}
                  onClick={() =>
                    setOpenSection((s) => (s === "fabric" ? null : "fabric"))
                  }
                >
                  <span>Fabric &amp; Care</span>
                  <span>{openSection === "fabric" ? "−" : "+"}</span>
                </button>
                {openSection === "fabric" && (
                  <p className={styles.accordionBody}>
                    {product.fabricAndCare}
                  </p>
                )}
              </div>

              <div className={styles.accordionItem}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={openSection === "delivery"}
                  onClick={() =>
                    setOpenSection((s) =>
                      s === "delivery" ? null : "delivery"
                    )
                  }
                >
                  <span>Delivery &amp; Returns</span>
                  <span>{openSection === "delivery" ? "−" : "+"}</span>
                </button>
                {openSection === "delivery" && (
                  <p className={styles.accordionBody}>{product.deliveryInfo}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {related.length > 0 && (
          <section className={styles.related}>
            <div className="accent-line-left" />
            <h2>You May Also Appreciate</h2>
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Buy Bar above bottom nav */}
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
          onClick={handleAdd}
          disabled={isOutOfStock}
          className="btn btn-primary"
          style={{
            opacity: isOutOfStock ? 0.5 : 1,
            cursor: isOutOfStock ? "not-allowed" : "pointer",
          }}
        >
          {isOutOfStock ? "Sold Out" : "Add to Bag"}
        </button>
      </div>
    </div>
  );
}
