import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getStoreContent } from "@/lib/content-store";
import ProductCard from "@/components/ProductCard";
import GallerySection from "@/components/GallerySection";
import ContactForm from "@/components/ContactForm";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const TESTIMONIALS = [
  {
    quote:
      "Zinora Fits completely transformed my wardrobe. The quality is unmatched and the designs are stunning. I get compliments every time I wear their pieces.",
    author: "Amara Okafor",
    city: "Lagos, Nigeria",
  },
  {
    quote:
      "Finally, a brand that understands affordable luxury. My entire family shops here — from my husband to my kids. The children's collection is absolutely adorable!",
    author: "Chioma Adeleke",
    city: "Abuja, Nigeria",
  },
  {
    quote:
      "The attention to detail is incredible. You can feel the African heritage in every piece. Zinora Fits is not just fashion — it's a movement.",
    author: "Emmanuel Bassey",
    city: "Accra, Ghana",
  },
];

export default async function HomePage() {
  const { collections, about, products, gallery } = await getStoreContent();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className={styles.hero} id="home">
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}>Est. 2024 — Lagos, Nigeria</div>
          <h1>
            Zinora <span>Fits</span>
          </h1>
          <div className={styles.heroTagline}>Affordable Luxury Fashion</div>
          <p className={styles.heroDesc}>
            Elevated African fashion for men, women, and children. Where
            heritage meets modern elegance — crafted with pride, worn with
            confidence.
          </p>
          <div className={styles.heroCta}>
            <Link href="/shop" className="btn btn-primary">
              Shop Collection
            </Link>
            <a href="#about" className="btn btn-outline-light">
              Our Story
            </a>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className={styles.collections} id="collections">
        <div className="container">
          <div className="section-header">
            <div className="gold-line" />
            <h2>Our Collections</h2>
            <p>
              Discover curated pieces that celebrate African culture with
              contemporary sophistication.
            </p>
          </div>
          <div className={styles.collectionGrid}>
            {collections.map((col) => (
              <Link
                key={col.id}
                href={col.href}
                className={styles.collectionCard}
              >
                <Image
                  src={col.image}
                  alt={`${col.title}'s Collection`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className={styles.collectionImg}
                />
                <div className={styles.collectionOverlay}>
                  <h3>{col.title}</h3>
                  <p>{col.subtitle}</p>
                  <span className={styles.collectionArrow}>Explore →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Pieces */}
      <section className={styles.featured} id="featured">
        <div className="container">
          <div className={styles.featuredHeader}>
            <div>
              <div className="gold-line-left" />
              <h2>Featured Pieces</h2>
              <p>
                Hand-finished silhouettes ready to ship from our Lagos atelier.
              </p>
            </div>
            <Link href="/shop" className="btn btn-outline-dark">
              View All Pieces
            </Link>
          </div>
          <div className={styles.productGrid}>
            {displayProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className={styles.about} id="about">
        <div className="container">
          <div className={styles.aboutGrid}>
            <div className={styles.aboutImageWrap}>
              <Image
                src={about.image}
                alt={about.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className={styles.aboutContent}>
              <div className="gold-line-left" />
              <h2>{about.title}</h2>
              <p>{about.paragraph1}</p>
              <p>{about.paragraph2}</p>
              <div className={styles.stats}>
                <div>
                  <span className={styles.statValue}>500+</span>
                  <span className={styles.statLabel}>Happy Clients</span>
                </div>
                <div>
                  <span className={styles.statValue}>{collections.length}</span>
                  <span className={styles.statLabel}>Collections</span>
                </div>
                <div>
                  <span className={styles.statValue}>100%</span>
                  <span className={styles.statLabel}>Quality</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Lookbook Gallery with Lightbox */}
      <GallerySection items={gallery} />

      {/* Testimonials */}
      <section className={styles.testimonials}>
        <div className="container">
          <div className="section-header">
            <div className="gold-line" />
            <h2>What Our Clients Say</h2>
            <p>Real stories from the Zinora family.</p>
          </div>
          <div className={styles.testimonialGrid}>
            {TESTIMONIALS.map((t) => (
              <div key={t.author} className={styles.testimonialCard}>
                <div>
                  <div className={styles.stars} aria-label="5 out of 5 stars">
                    ★★★★★
                  </div>
                  <p className={styles.quote}>&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div>
                  <div className={styles.authorName}>{t.author}</div>
                  <div className={styles.authorCity}>{t.city}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className={styles.contact} id="contact">
        <div className="container">
          <div className="section-header">
            <div className="gold-line" />
            <h2>Get in Touch</h2>
            <p>
              We&apos;d love to hear from you. Reach out for orders,
              collaborations, or bespoke fittings.
            </p>
          </div>
          <div className={styles.contactGrid}>
            <div className={styles.contactInfo}>
              <h3>Let&apos;s Connect</h3>
              <p className={styles.contactIntro}>
                Whether you&apos;re looking for a custom piece, family matching
                sets, bulk orders, or just want to learn more about Zinora Fits,
                our team is here to help.
              </p>
              <div className={styles.detailItem}>
                <div className={styles.detailIcon} aria-hidden="true">
                  ✉
                </div>
                <div>
                  <h4>Email</h4>
                  <span>hello@zinorafits.com</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <div className={styles.detailIcon} aria-hidden="true">
                  ◎
                </div>
                <div>
                  <h4>Location</h4>
                  <span>Lagos, Nigeria</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <div className={styles.detailIcon} aria-hidden="true">
                  ☎
                </div>
                <div>
                  <h4>Phone</h4>
                  <span>+234 800 ZINORA</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <div className={styles.detailIcon} aria-hidden="true">
                  ◷
                </div>
                <div>
                  <h4>Hours</h4>
                  <span>Mon — Sat: 9AM — 6PM WAT</span>
                </div>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
