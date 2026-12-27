"use client";

import React, { useState } from "react";
import Image from "next/image";
import type { Category } from "@/data/products";
import type {
  AboutContent,
  CollectionItem,
  GalleryItem,
  HeroSlide,
  MediaAsset,
} from "@/lib/content-store";
import styles from "../admin.module.css";

interface HeroSliderEditorProps {
  slides: HeroSlide[];
  onUpdateSlide: (
    id: string,
    patch: Partial<HeroSlide>,
    autoSave?: boolean
  ) => void;
  onUploadFile: (file: File) => Promise<string | null>;
  onPickMedia: (cb: (url: string) => void) => void;
}

export function HeroSliderEditor({
  slides,
  onUpdateSlide,
  onUploadFile,
  onPickMedia,
}: HeroSliderEditorProps) {
  const [previewIdx, setPreviewIdx] = useState(0);
  const safePreview = slides[previewIdx % Math.max(1, slides.length)] || slides[0];

  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Homepage Hero CMS</span>
          <h2 className={styles.sectionHeading}>
            3 Auto-Playing Picture Hero Slides
          </h2>
        </div>
      </div>

      {safePreview && (
        <div className={styles.heroPreview}>
          <Image
            src={safePreview.image}
            alt={`${safePreview.titleMain} ${safePreview.titleAccent}`}
            fill
            sizes="900px"
            style={{ objectFit: "cover", objectPosition: "center 22%" }}
          />
          <div className={styles.heroPreviewScrim} aria-hidden="true" />
          <div className={styles.heroPreviewBody}>
            <span
              style={{
                fontSize: "10px",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                padding: "4px 12px",
                border: "1px solid rgba(196, 181, 253, 0.6)",
              }}
            >
              {safePreview.eyebrow}
            </span>
            <div
              style={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: "34px",
                lineHeight: 1.05,
              }}
            >
              {safePreview.titleMain}{" "}
              <span style={{ color: "#c4b5fd" }}>
                {safePreview.titleAccent}
              </span>
            </div>
            <div
              style={{
                fontSize: "11px",
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                opacity: 0.9,
              }}
            >
              {safePreview.tagline}
            </div>
          </div>

          <div className={styles.heroPreviewTabs}>
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPreviewIdx(idx)}
                style={{
                  padding: "4px 10px",
                  border: "none",
                  background:
                    idx === previewIdx
                      ? "var(--accent)"
                      : "rgba(255, 255, 255, 0.2)",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: 600,
                }}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={styles.cardGrid}>
        {slides.map((slide, idx) => (
          <div key={slide.id} className={styles.card}>
            <div className={styles.cardMediaWide}>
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
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      const url = await onUploadFile(file);
                      if (url) onUpdateSlide(slide.id, { image: url }, true);
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    onPickMedia((url) =>
                      onUpdateSlide(slide.id, { image: url }, true)
                    )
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
                    onUpdateSlide(slide.id, { eyebrow: e.target.value })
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
                      onUpdateSlide(slide.id, { titleMain: e.target.value })
                    }
                  />
                </div>
                <div className={styles.field}>
                  <label>Headline Accent</label>
                  <input
                    type="text"
                    value={slide.titleAccent}
                    onChange={(e) =>
                      onUpdateSlide(slide.id, { titleAccent: e.target.value })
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
                    onUpdateSlide(slide.id, { tagline: e.target.value })
                  }
                />
              </div>

              <div className={styles.field}>
                <label>Description</label>
                <textarea
                  value={slide.description}
                  onChange={(e) =>
                    onUpdateSlide(slide.id, { description: e.target.value })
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
                      onUpdateSlide(slide.id, {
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
                      onUpdateSlide(slide.id, {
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
                      onUpdateSlide(slide.id, {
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
                      onUpdateSlide(slide.id, {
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
  );
}

interface CollectionsStoryEditorProps {
  collections: CollectionItem[];
  about: AboutContent;
  onUpdateCollection: (
    id: Category,
    patch: Partial<CollectionItem>,
    autoSave?: boolean
  ) => void;
  onUpdateAbout: (patch: Partial<AboutContent>, autoSave?: boolean) => void;
  onUploadFile: (file: File) => Promise<string | null>;
  onPickMedia: (cb: (url: string) => void) => void;
}

export function CollectionsStoryEditor({
  collections,
  about,
  onUpdateCollection,
  onUpdateAbout,
  onUploadFile,
  onPickMedia,
}: CollectionsStoryEditorProps) {
  return (
    <>
      <div>
        <span className={styles.kicker}>Department Showcases</span>
        <h2 className={styles.sectionHeading}>Collection Covers</h2>
      </div>

      <div className={styles.cardGrid}>
        {collections.map((col) => (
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
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      const url = await onUploadFile(file);
                      if (url) onUpdateCollection(col.id, { image: url }, true);
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    onPickMedia((url) =>
                      onUpdateCollection(col.id, { image: url }, true)
                    )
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
                    onUpdateCollection(col.id, { title: e.target.value })
                  }
                />
              </div>
              <div className={styles.field}>
                <label>Subtitle</label>
                <input
                  type="text"
                  value={col.subtitle}
                  onChange={(e) =>
                    onUpdateCollection(col.id, { subtitle: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ paddingTop: "8px" }}>
        <span className={styles.kicker}>Editorial Biography</span>
        <h2 className={styles.sectionHeading}>Atelier Story Section</h2>
      </div>

      <div className={styles.aboutPanel}>
        <div>
          <div className={styles.cardMediaWide} style={{ border: "1px solid var(--border)" }}>
            <Image
              src={about.image}
              alt={about.title}
              fill
              sizes="320px"
              style={{ objectFit: "cover", objectPosition: "center 20%" }}
            />
          </div>
          <div className={styles.uploadRow} style={{ marginTop: "12px" }}>
            <label className={styles.uploadBtn}>
              Replace Story Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  const url = await onUploadFile(file);
                  if (url) onUpdateAbout({ image: url }, true);
                }}
              />
            </label>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() =>
                onPickMedia((url) => onUpdateAbout({ image: url }, true))
              }
            >
              From Library
            </button>
          </div>
        </div>

        <div className={styles.listStack}>
          <div className={styles.field}>
            <label>Section Heading</label>
            <input
              type="text"
              value={about.title}
              onChange={(e) => onUpdateAbout({ title: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Paragraph 1</label>
            <textarea
              value={about.paragraph1}
              onChange={(e) => onUpdateAbout({ paragraph1: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Paragraph 2</label>
            <textarea
              value={about.paragraph2}
              onChange={(e) => onUpdateAbout({ paragraph2: e.target.value })}
            />
          </div>
        </div>
      </div>
    </>
  );
}

interface LookbookEditorProps {
  gallery: GalleryItem[];
  products?: { slug: string; name: string }[];
  onUpdateItem: (
    id: string,
    patch: Partial<GalleryItem>,
    autoSave?: boolean
  ) => void;
  onAddLook: (url: string) => Promise<void>;
  onRemoveLook: (id: string) => void;
  onUploadFile: (file: File) => Promise<string | null>;
  onPickMedia: (cb: (url: string) => void) => void;
}

export function LookbookEditor({
  gallery,
  products = [],
  onUpdateItem,
  onAddLook,
  onRemoveLook,
  onUploadFile,
  onPickMedia,
}: LookbookEditorProps) {
  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Editorial Archive</span>
          <h2 className={styles.sectionHeading}>
            Lookbook Gallery ({gallery.length})
          </h2>
        </div>

        <label className="btn btn-primary" style={{ position: "relative" }}>
          + Add Lookbook Photo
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
              if (url) await onAddLook(url);
            }}
          />
        </label>
      </div>

      <div className={styles.cardGrid}>
        {gallery.map((item) => (
          <div key={item.id} className={styles.card}>
            <div className={styles.cardMediaWide}>
              <Image
                src={item.src}
                alt={item.title}
                fill
                sizes="380px"
                style={{ objectFit: "cover", objectPosition: "center 20%" }}
              />
            </div>

            <div className={styles.cardBody}>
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
                      if (url) onUpdateItem(item.id, { src: url }, true);
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() =>
                    onPickMedia((url) =>
                      onUpdateItem(item.id, { src: url }, true)
                    )
                  }
                >
                  From Library
                </button>
              </div>

              <div className={styles.field}>
                <label>Look Title</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) =>
                    onUpdateItem(item.id, { title: e.target.value })
                  }
                />
              </div>

              <div className={styles.field}>
                <label>Caption</label>
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) =>
                    onUpdateItem(item.id, { caption: e.target.value })
                  }
                />
              </div>

              {products.length > 0 && (
                <div className={styles.field}>
                  <label>Linked Product</label>
                  <select
                    value={item.slug || products[0]?.slug || ""}
                    onChange={(e) =>
                      onUpdateItem(item.id, { slug: e.target.value })
                    }
                  >
                    {products.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {gallery.length > 1 && (
                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={() => onRemoveLook(item.id)}
                  style={{ alignSelf: "flex-end" }}
                >
                  Remove Look
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

interface MediaLibrarySectionProps {
  mediaAssets: MediaAsset[];
  onUploadFile: (file: File) => Promise<string | null>;
  onUploadedToast: () => void;
}

export function MediaLibrarySection({
  mediaAssets,
  onUploadFile,
  onUploadedToast,
}: MediaLibrarySectionProps) {
  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Shared Atelier Assets</span>
          <h2 className={styles.sectionHeading}>
            Media Library ({mediaAssets.length})
          </h2>
        </div>

        <label className="btn btn-primary" style={{ position: "relative" }}>
          Upload New Image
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
              if (url) onUploadedToast();
            }}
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
  );
}
