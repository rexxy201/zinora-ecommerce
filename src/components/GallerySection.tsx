"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import type { GalleryItem } from "@/lib/content-store";
import styles from "./GallerySection.module.css";

interface GallerySectionProps {
  items: GalleryItem[];
}

export default function GallerySection({ items }: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % items.length
    );
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section id="gallery" className={styles.section}>
      <div className="container">
        <div className={`section-header ${styles.header}`}>
          <div className="accent-line" />
          <h2>The Lookbook Gallery</h2>
          <p>
            A glimpse into the Zinora world — where every hand-finished stitch
            tells a story.
          </p>
        </div>

        <div className={`${styles.grid} no-scrollbar`}>
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`${styles.card} image-zoom-effect`}
              aria-label={`View ${item.title} lookbook photo`}
            >
              <div className={`${styles.mediaWrap} image-frame`}>
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 74vw, 33vw"
                  style={{ objectFit: "cover" }}
                />
                <span className={styles.tag}>Look {String(idx + 1).padStart(2, "0")}</span>
              </div>
              <div className={styles.captionBar}>
                <h3 className={styles.lookTitle}>{item.title}</h3>
                <p className={styles.lookCaption}>{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {activeItem && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
        >
          <div
            className={styles.lightboxInner}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.closeBtn}
              onClick={closeLightbox}
              aria-label="Close gallery lightbox"
            >
              &times;
            </button>

            <div className={styles.lightboxMedia}>
              <Image
                src={activeItem.src}
                alt={activeItem.title}
                fill
                sizes="(max-width: 900px) 100vw, 60vw"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div className={styles.lightboxInfo}>
              <div className="accent-line-left" />
              <span className={styles.lightboxEyebrow}>
                Zinora Editorial Archive
              </span>
              <h3>{activeItem.title}</h3>
              <p>{activeItem.caption}</p>

              <div className={styles.lightboxActions}>
                <Link
                  href={`/products/${activeItem.slug}`}
                  className="btn btn-primary"
                  onClick={closeLightbox}
                >
                  Shop This Look
                </Link>
              </div>

              <div className={styles.navBtns}>
                <button
                  type="button"
                  onClick={showPrev}
                  className={styles.navBtn}
                  aria-label="Previous look"
                >
                  &larr; Prev
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className={styles.navBtn}
                  aria-label="Next look"
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
