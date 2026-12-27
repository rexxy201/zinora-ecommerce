"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroSlide } from "@/lib/content-store";
import styles from "./HeroSlider.module.css";

interface HeroSliderProps {
  slides: HeroSlide[];
}

const SLIDE_DURATION = 5000;

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const mouseStartX = useRef<number | null>(null);
  const remainingRef = useRef<number>(SLIDE_DURATION);
  const startedAtRef = useRef<number | null>(null);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const isPaused = manualPaused || hoverPaused || slides.length <= 1;

  useEffect(() => {
    if (isPaused) {
      if (startedAtRef.current !== null) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(80, remainingRef.current - elapsed);
        startedAtRef.current = null;
      }
      return;
    }

    startedAtRef.current = Date.now();
    const delay = remainingRef.current;
    const timer = setTimeout(() => {
      remainingRef.current = SLIDE_DURATION;
      startedAtRef.current = null;
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, delay);

    return () => clearTimeout(timer);
  }, [safeIndex, isPaused, slides.length]);

  const goTo = (nextIdx: number) => {
    if (slides.length === 0) return;
    remainingRef.current = SLIDE_DURATION;
    startedAtRef.current = null;
    setActiveIndex((nextIdx + slides.length) % slides.length);
  };

  if (slides.length === 0) return null;

  return (
    <section
      id="home"
      tabIndex={0}
      aria-label="Featured Collections Slider — use Left and Right arrow keys to switch slides"
      className={`${styles.hero} ${isPaused ? styles.paused : ""} ${
        dragging ? styles.dragging : ""
      }`}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(safeIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(safeIndex + 1);
        }
      }}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => {
        setHoverPaused(false);
        mouseStartX.current = null;
        setDragging(false);
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(diff) > 40) {
          goTo(safeIndex + (diff < 0 ? 1 : -1));
        }
      }}
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest("a, button")) return;
        mouseStartX.current = e.clientX;
        setDragging(true);
      }}
      onMouseUp={(e) => {
        setDragging(false);
        if (mouseStartX.current === null) return;
        const diff = e.clientX - mouseStartX.current;
        mouseStartX.current = null;
        if (Math.abs(diff) > 45) {
          goTo(safeIndex + (diff < 0 ? 1 : -1));
        }
      }}
    >
      {slides.map((slide, idx) => {
        const active = idx === safeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!active}
            className={`${styles.slide} ${active ? styles.slideActive : ""}`}
          >
            <Image
              src={slide.image}
              alt={`${slide.titleMain} ${slide.titleAccent}`}
              fill
              preload={idx === 0}
              sizes="100vw"
              className={styles.bgImg}
            />
            <div className={styles.scrim} aria-hidden="true" />

            <div className={styles.content}>
              {slide.eyebrow && (
                <span className={styles.eyebrow}>{slide.eyebrow}</span>
              )}
              {idx === 0 ? (
                <h1 className={styles.title}>
                  {slide.titleMain}{" "}
                  {slide.titleAccent && <span>{slide.titleAccent}</span>}
                </h1>
              ) : (
                <h2 className={styles.title}>
                  {slide.titleMain}{" "}
                  {slide.titleAccent && <span>{slide.titleAccent}</span>}
                </h2>
              )}
              {slide.tagline && (
                <div className={styles.tagline}>{slide.tagline}</div>
              )}
              {slide.description && (
                <p className={styles.desc}>{slide.description}</p>
              )}
              <div className={styles.ctas}>
                {slide.primaryCtaLabel && (
                  <Link
                    href={slide.primaryCtaHref || "/shop"}
                    tabIndex={active ? undefined : -1}
                    className="btn btn-primary"
                  >
                    {slide.primaryCtaLabel}
                  </Link>
                )}
                {slide.secondaryCtaLabel && (
                  <Link
                    href={slide.secondaryCtaHref || "/#about"}
                    tabIndex={active ? undefined : -1}
                    className="btn btn-outline-light"
                  >
                    {slide.secondaryCtaLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {slides.length > 1 && (
        <div className={styles.controls}>
          {slides.map((slide, idx) => {
            const active = idx === safeIndex;
            const done = idx < safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`${styles.progressTrack} ${
                  active
                    ? styles.progressActive
                    : done
                      ? styles.progressDone
                      : ""
                }`}
              >
                <span className={styles.progressBar}>
                  <span
                    key={active ? `active-${safeIndex}` : slide.id}
                    className={styles.progressFill}
                  />
                </span>
              </button>
            );
          })}
          <button
            type="button"
            className={styles.playBtn}
            onClick={() => setManualPaused((p) => !p)}
            aria-label={
              manualPaused ? "Resume hero slideshow" : "Pause hero slideshow"
            }
          >
            {manualPaused ? "▶" : "❚❚"}
          </button>
        </div>
      )}
    </section>
  );
}
