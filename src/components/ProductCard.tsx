"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { format, addToCart, openQuickAdd, toggleWishlist, isWishlisted } =
    useStore();
  const saved = isWishlisted(product.slug);
  const isOutOfStock = product.inStock === false || product.stockCount === 0;

  const defaultColor = product.colors[0]?.name ?? "Signature";
  const defaultSize =
    product.sizes[Math.min(1, product.sizes.length - 1)] ?? "M";

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        {isOutOfStock ? (
          <span className={`${styles.badge} ${styles.badgeOut}`}>Sold Out</span>
        ) : (
          product.badge && <span className={styles.badge}>{product.badge}</span>
        )}

        <button
          type="button"
          className={`${styles.wishBtn} ${saved ? styles.wishActive : ""}`}
          onClick={() => toggleWishlist(product.slug, product.name)}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M12 21s-7-4.5-9.3-8.5C.8 9.1 2.7 5 6.5 5c2.1 0 3.7 1.2 4.5 2.6C11.8 6.2 13.4 5 15.5 5c3.8 0 5.7 4.1 3.8 7.5C19 16.5 12 21 12 21z" />
          </svg>
        </button>

        <Link
          href={`/products/${product.slug}`}
          className={styles.imageLink}
          aria-label={product.name}
        >
          <div className={styles.imageFrame}>
            <Image
              src={product.image}
              alt={`${product.name} — ${product.subtitle}`}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className={styles.image}
            />
          </div>
        </Link>
      </div>

      <div className={styles.meta}>
        <span className={styles.category}>{product.category}</span>
        <Link href={`/products/${product.slug}`} className={styles.title}>
          {product.name}
        </Link>

        <div className={styles.priceRow}>
          <span className={styles.price}>
            {format(product.priceNGN)}
            {product.compareAtPriceNGN && (
              <span className={styles.comparePrice}>
                {format(product.compareAtPriceNGN)}
              </span>
            )}
          </span>
          <button
            type="button"
            className={styles.addHoverBtn}
            disabled={isOutOfStock}
            onClick={() => {
              if (product.colors.length > 1 || product.sizes.length > 1) {
                openQuickAdd(product);
              } else {
                addToCart(product, defaultColor, defaultSize, 1);
              }
            }}
          >
            {isOutOfStock ? "Sold Out" : "Select Options"}
          </button>
        </div>

        <button
          type="button"
          className={styles.mobileTapAdd}
          disabled={isOutOfStock}
          onClick={() => openQuickAdd(product)}
        >
          {isOutOfStock ? "Sold Out" : "+ Add"}
        </button>
      </div>
    </article>
  );
}
