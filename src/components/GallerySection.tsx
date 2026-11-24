"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { GalleryItem } from "@/lib/content-store";
import styles from "./GallerySection.module.css";

interface GallerySectionProps {
  items: GalleryItem[];
}

export default function GallerySection({ items }: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section id="gallery" className={styles.section}>
      <div className="container">
        <div className={`section-header ${styles.header}`}>
          <div className="gold-line" />
          <h2>The Gallery</h2>
          <p>
            A glimpse into the Zinora world — where every stitch tells a story.
          </p>
        </div>

        <div className={styles.grid}>
          {items.map((item, idx) => (
            <button
              key={item.id || `${item.title}-${idx}`}
              type="button"
              className={styles.tile}
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${item.title}`}
            >
              <Image
                src={item.src}
                alt={item.title}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className={styles.tileImg}
              />
              <div className={styles.tileOverlay}>
                <span className={styles.tileLabel}>View Look</span>
                <span className={styles.tileTitle}>{item.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeItem && activeIndex !== null && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className={styles.lightboxCard}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.lightboxClose}
              onClick={() => setActiveIndex(null)}
              aria-label="Close lookbook preview"
            >
              ×
            </button>
            <div className={styles.lightboxMedia}>
              <Image
                src={activeItem.src}
                alt={activeItem.title}
                fill
                sizes="(max-width: 720px) 100vw, 500px"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className={styles.lightboxInfo}>
              <div className="gold-line-left" />
              <h3>{activeItem.title}</h3>
              <p>{activeItem.caption}</p>
              <Link
                href={`/products/${activeItem.slug}`}
                className="btn btn-primary"
                onClick={() => setActiveIndex(null)}
              >
                Shop This Piece
              </Link>
              <div className={styles.navBtns}>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + items.length) % items.length
                    )
                  }
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % items.length)
                  }
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
