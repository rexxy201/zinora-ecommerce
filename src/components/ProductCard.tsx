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
  const { format, addToCart, toggleWishlist, isWishlisted } = useStore();
  const saved = isWishlisted(product.slug);

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        {product.badge && <span className={styles.badge}>{product.badge}</span>}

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
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M12 21s-7-4.5-9.3-8.5C.8 9.1 2.7 5 6.5 5c2.1 0 3.7 1.2 4.5 2.6C11.8 6.2 13.4 5 15.5 5c3.8 0 5.7 4.1 3.8 7.5C19 16.5 12 21 12 21z" />
          </svg>
        </button>

        <Link
          href={`/products/${product.slug}`}
          className={styles.imageLink}
          aria-label={product.name}
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={styles.image}
          />
        </Link>

        <button
          type="button"
          className={styles.quickAdd}
          onClick={() =>
            addToCart(
              product,
              product.colors[0].name,
              product.sizes[Math.min(1, product.sizes.length - 1)]
            )
          }
        >
          Quick Add · {product.sizes[Math.min(1, product.sizes.length - 1)]}
        </button>
      </div>

      <div className={styles.meta}>
        <span className={styles.category}>{product.category}</span>
        <Link href={`/products/${product.slug}`} className={styles.title}>
          {product.name}
        </Link>
        <div className={styles.priceRow}>
          <span className={styles.price}>{format(product.priceNGN)}</span>
          {product.compareAtPriceNGN && (
            <span className={styles.comparePrice}>
              {format(product.compareAtPriceNGN)}
            </span>
          )}
        </div>
        <div className={styles.swatches} aria-label="Available colors">
          {product.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className={styles.swatch}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
