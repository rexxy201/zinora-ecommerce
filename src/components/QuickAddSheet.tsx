"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import styles from "./QuickAddSheet.module.css";

function QuickAddInner({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart, format } = useStore();
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name ?? "Signature"
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[Math.min(1, product.sizes.length - 1)] ?? "M"
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Select options for ${product.name}`}
    >
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.handle} />
        <div className={styles.headRow}>
          <div className={styles.thumb}>
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="68px"
              style={{ objectFit: "cover" }}
            />
          </div>
          <div className={styles.meta}>
            <div className={styles.cat}>{product.category}</div>
            <div className={styles.title}>{product.name}</div>
            <div className={styles.price}>{format(product.priceNGN)}</div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close variant selector"
          >
            ×
          </button>
        </div>

        <div>
          <div className={styles.label}>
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

        <div>
          <div className={styles.label}>
            Select Size: <strong>{selectedSize}</strong>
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

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: "100%" }}
          onClick={() => {
            addToCart(product, selectedColor, selectedSize, 1);
            onClose();
          }}
        >
          Add to Bag · {format(product.priceNGN)}
        </button>
      </div>
    </div>
  );
}

export default function QuickAddSheet() {
  const { quickAddProduct, closeQuickAdd } = useStore();
  if (!quickAddProduct) return null;

  return (
    <QuickAddInner
      key={quickAddProduct.slug}
      product={quickAddProduct}
      onClose={closeQuickAdd}
    />
  );
}
