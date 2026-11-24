"use client";

import React, { useState } from "react";
import styles from "./ContactForm.module.css";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className={styles.formCard}>
      {submitted ? (
        <div className={styles.confirmation} role="status">
          <h4>Message Received</h4>
          <p>
            Thank you, {name || "friend"}. Our Lagos atelier team will respond
            to <strong>{email}</strong> within one business day.
          </p>
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setEmail("");
              setSubject("");
              setMessage("");
            }}
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className={styles.group}>
            <label htmlFor="contact-name">Your Name</label>
            <input
              id="contact-name"
              type="text"
              placeholder="Enter your name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className={styles.group}>
            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              type="email"
              placeholder="Enter your email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className={styles.group}>
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              type="text"
              placeholder="Custom tailoring, bulk order, or inquiry"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className={styles.group}>
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              placeholder="Tell us more..."
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <button
            id="contact-submit-btn"
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
          >
            Send Message
          </button>
        </form>
      )}
    </div>
  );
}
