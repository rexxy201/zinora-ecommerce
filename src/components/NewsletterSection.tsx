"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/context/StoreContext";
import styles from "./NewsletterSection.module.css";

export default function NewsletterSection() {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setJoined(true);
    setEmail("");
    showToast("Welcome to the Zinora Private List — use code ZINORA10");
  };

  return (
    <section className={styles.section} aria-label="Newsletter signup">
      <div className="container">
        <div className={styles.inner}>
          <div className="accent-line" />
          <span className={styles.eyebrow}>Private Atelier Invitations</span>
          <h2 className={styles.title}>Join Our Private List</h2>
          <p className={styles.subtitle}>
            Receive early access to seasonal capsule drops, Lagos trunk shows,
            and enjoy 10% off your first piece with code{" "}
            <strong className={styles.code}>ZINORA10</strong>.
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <label htmlFor="zinora-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="zinora-newsletter-email"
              type="email"
              required
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
            <button type="submit" className={`btn btn-primary ${styles.submit}`}>
              {joined ? "Subscribed" : "Subscribe"}
            </button>
          </form>

          {joined && (
            <p className={styles.confirmation}>
              Thank you — code <strong>ZINORA10</strong> is active for your first
              Zinora order.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
