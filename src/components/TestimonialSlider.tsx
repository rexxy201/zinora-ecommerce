"use client";

import { useState, useEffect } from "react";
import styles from "./TestimonialSlider.module.css";

interface TestimonialItem {
  quote: string;
  author: string;
  location: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "The hand-embroidered Kaftan arrived in London before the gala — the structured shoulder, drape, and silk-threaded crest felt truly bespoke.",
    author: "Emmanuel Bassey",
    location: "Mayfair, London",
  },
  {
    quote:
      "Zinora Fits understands modern African tailoring. Every stitch on my silk Boubou moves effortlessly from Victoria Island dinners to gallery openings.",
    author: "Amara Okafor",
    location: "Victoria Island, Lagos",
  },
  {
    quote:
      "Finally a luxury house where custom Adire textiles meet crisp architectural precision. My entire family wears Zinora for every milestone.",
    author: "Chioma Adeleke",
    location: "Maitama, Abuja",
  },
];

export default function TestimonialSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const prevSlide = () => {
    setActive((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const nextSlide = () => {
    setActive((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const current = TESTIMONIALS[active];

  return (
    <section
      className={styles.section}
      aria-label="Client Testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container">
        <div className={styles.inner}>
          <span className={styles.eyebrow}>We Love Good Compliments</span>

          <div className={styles.stage}>
            <blockquote key={active} className={styles.quote}>
              &ldquo;{current.quote}&rdquo;
            </blockquote>
            <div className={styles.attribution}>
              <span className={styles.author}>{current.author}</span>
              <span className={styles.dotSep} aria-hidden="true">
                /
              </span>
              <span className={styles.location}>{current.location}</span>
            </div>
          </div>

          <div className={styles.controls}>
            <button
              type="button"
              onClick={prevSlide}
              className={styles.arrowBtn}
              aria-label="Previous testimonial"
            >
              &larr;
            </button>

            <div
              className={styles.dots}
              role="tablist"
              aria-label="Testimonial slides"
            >
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.author}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={`Testimonial by ${item.author}`}
                  className={`${styles.dot} ${
                    idx === active ? styles.dotActive : ""
                  }`}
                  onClick={() => setActive(idx)}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={nextSlide}
              className={styles.arrowBtn}
              aria-label="Next testimonial"
            >
              &rarr;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
