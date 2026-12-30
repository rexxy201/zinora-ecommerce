import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCachedStoreContent } from "@/lib/content-store";
import { getCachedStoreSettings } from "@/lib/ops-store";
import { buildOrganizationAndStoreJsonLd, safeJsonLd } from "@/lib/seo";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import TestimonialSlider from "@/components/TestimonialSlider";
import GallerySection from "@/components/GallerySection";
import NewsletterSection from "@/components/NewsletterSection";
import ContactForm from "@/components/ContactForm";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
  },
};

export default async function HomePage() {
  const [{ heroSlides, collections, about, products, gallery }, settings] =
    await Promise.all([getCachedStoreContent(), getCachedStoreSettings()]);
  const { business } = settings;

  const menCol = collections.find((c) => c.id === "men");
  const womenCol = collections.find((c) => c.id === "women");
  const childCol = collections.find((c) => c.id === "children");

  const quickStories = [
    {
      label: "New In",
      href: "/shop",
      image: products[0]?.image || "/images/women-boubou.jpg",
    },
    {
      label: "Men",
      href: "/shop?category=men",
      image: menCol?.image || "/images/men-kaftan.jpg",
    },
    {
      label: "Women",
      href: "/shop?category=women",
      image: womenCol?.image || "/images/women-dress.jpg",
    },
    {
      label: "Children",
      href: "/shop?category=children",
      image: childCol?.image || "/images/children-set.jpg",
    },
    {
      label: "Lookbook",
      href: "/#gallery",
      image: gallery[0]?.src || "/images/men-agbada.jpg",
    },
    {
      label: "Atelier",
      href: "/#about",
      image: about.image || "/images/atelier-craft.jpg",
    },
    {
      label: "Saved",
      href: "/shop?saved=1",
      image: products[1]?.image || "/images/women-adire.jpg",
    },
  ];

  const featuredList = products.filter((p) => p.featured);
  const newArrivals = (
    featuredList.length >= 4
      ? featuredList
      : [...featuredList, ...products.filter((p) => !p.featured)]
  ).slice(0, 4);

  const bestsellerPool = products.filter((p) => p.badge === "Bestseller");
  const bestSellers = (
    bestsellerPool.length >= 4
      ? bestsellerPool
      : [
          ...bestsellerPool,
          ...products.filter(
            (p) =>
              p.badge !== "Bestseller" && !newArrivals.some((n) => n.slug === p.slug)
          ),
          ...products,
        ]
  )
    .filter(
      (item, index, arr) => arr.findIndex((x) => x.slug === item.slug) === index
    )
    .slice(0, 4);

  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(buildOrganizationAndStoreJsonLd(business)),
        }}
      />

      {/* 1. Auto-playing 3-Slide Editorial Hero */}
      <HeroSlider slides={heroSlides} />

      {/* 2. Mobile-First Quick Stories Strip */}
      <section className={styles.storiesSection} aria-label="Quick navigation">
        <div className="container">
          <div className={`${styles.storiesTrack} no-scrollbar`}>
            {quickStories.map((story) => (
              <Link key={story.label} href={story.href} className={styles.storyItem}>
                <span className={styles.storyRing}>
                  <span className={styles.storyThumb}>
                    <Image
                      src={story.image}
                      alt={`Browse ${story.label} at Zinora Fits`}
                      fill
                      sizes="76px"
                      style={{ objectFit: "cover" }}
                    />
                  </span>
                </span>
                <span className={styles.storyLabel}>{story.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Collections */}
      <section id="collections" className={styles.collectionsSection}>
        <div className="container">
          <div className="section-header">
            <div className="accent-line" />
            <h2>Our Collections</h2>
            <p>
              Architecturally cut silhouettes in West African woven silks,
              cashmere-cotton blends, and artisan hand-dyed prints.
            </p>
          </div>

          <div className={`${styles.collectionsGrid} no-scrollbar`}>
            {collections.map((col) => (
              <Link
                key={col.id}
                href={col.href}
                className={`${styles.collectionCard} image-zoom-effect`}
              >
                <div className={`${styles.collectionMedia} image-frame`}>
                  <Image
                    src={col.image}
                    alt={`${col.title} — ${col.subtitle} by Zinora Fits Lagos`}
                    fill
                    sizes="(max-width: 768px) 78vw, 33vw"
                    style={{ objectFit: "cover", objectPosition: "center 20%" }}
                  />
                </div>
                <div className={styles.collectionBody}>
                  <span className={styles.collectionTag}>{col.subtitle}</span>
                  <h3>{col.title}</h3>
                  <span className="link-underline">Explore Collection</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. New Arrivals */}
      <section className={styles.productsSection}>
        <div className="container">
          <div className={styles.rowHeader}>
            <div>
              <div className="accent-line-left" />
              <span className={styles.kicker}>Seasonal Drop</span>
              <h2>New Arrivals</h2>
            </div>
            <Link href="/shop" className="link-underline">
              View All Pieces
            </Link>
          </div>

          <div className={styles.productsGrid}>
            {newArrivals.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. 4 Service Highlights */}
      <section className={styles.servicesSection} aria-label="House Guarantees">
        <div className="container">
          <div className={styles.servicesGrid}>
            <div className={styles.serviceCard}>
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
                className={styles.serviceIcon}
              >
                <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z" />
              </svg>
              <h3>Bespoke Tailoring</h3>
              <p>Custom measurements hand-finished in our Victoria Island studio.</p>
            </div>

            <div className={styles.serviceCard}>
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
                className={styles.serviceIcon}
              >
                <rect x="2" y="7" width="14" height="10" />
                <path d="M16 10h4l2 3v4h-6z" />
                <circle cx="6.5" cy="18.5" r="1.5" />
                <circle cx="18.5" cy="18.5" r="1.5" />
              </svg>
              <h3>DHL Express Delivery</h3>
              <p>Fast dispatch across Lagos &amp; tracked flights to UK &amp; USA.</p>
            </div>

            <div className={styles.serviceCard}>
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
                className={styles.serviceIcon}
              >
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <h3>Seamless Exchanges</h3>
              <p>14-day complimentary alterations and fit adjustments worldwide.</p>
            </div>

            <div className={styles.serviceCard}>
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
                className={styles.serviceIcon}
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <h3>Private Client Care</h3>
              <p>Dedicated wardrobe stylists via WhatsApp and email concierge.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Atelier Split Feature with Rotating Circular Seal */}
      <section id="about" className={styles.aboutSection}>
        <div className="container">
          <div className={styles.aboutGrid}>
            <div className={styles.aboutMediaCol}>
              <div className={`${styles.aboutImageWrap} image-zoom-effect`}>
                <div className="image-frame">
                  <Image
                    src={about.image}
                    alt={`${about.title} — Zinora Fits Lagos Tailoring Atelier`}
                    fill
                    sizes="(max-width: 768px) 100vw, 48vw"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              </div>

              <div className={styles.sealWrap} aria-hidden="true">
                <svg
                  viewBox="0 0 140 140"
                  className={`${styles.sealSvg} spin-slow`}
                >
                  <defs>
                    <path
                      id="zinora-seal-path"
                      d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                    />
                  </defs>
                  <circle
                    cx="70"
                    cy="70"
                    r="64"
                    fill="rgba(255,255,255,0.92)"
                    stroke="#6d28d9"
                    strokeWidth="1"
                  />
                  <text
                    fill="#6d28d9"
                    fontSize="10.2"
                    fontWeight="600"
                    letterSpacing="2.4"
                  >
                    <textPath href="#zinora-seal-path">
                      ZINORA FITS &bull; LAGOS ATELIER &bull; EST 2024 &bull;
                    </textPath>
                  </text>
                  <text
                    x="70"
                    y="75"
                    textAnchor="middle"
                    fill="#111111"
                    fontSize="18"
                    fontFamily="Georgia, serif"
                  >
                    Z
                  </text>
                </svg>
              </div>
            </div>

            <div className={styles.aboutTextCol}>
              <div className="accent-line-left" />
              <span className={styles.kicker}>House Of Tailoring</span>
              <h2>{about.title}</h2>
              <p className={styles.aboutLead}>{about.paragraph1}</p>
              <p className={styles.aboutBody}>{about.paragraph2}</p>
              <div className={styles.aboutActions}>
                <Link href="/shop" className="btn btn-dark">
                  Explore Pieces
                </Link>
                <a href="#contact" className="btn btn-outline-dark">
                  Private Fitting
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Best Sellers */}
      <section className={styles.bestSellersSection}>
        <div className="container">
          <div className={styles.rowHeader}>
            <div>
              <div className="accent-line-left" />
              <span className={styles.kicker}>Most Requested</span>
              <h2>Signature Best Sellers</h2>
            </div>
            <Link href="/shop" className="link-underline">
              Shop Catalog
            </Link>
          </div>

          <div className={styles.productsGrid}>
            {bestSellers.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Client Compliments Slider */}
      <TestimonialSlider />

      {/* 9. Lookbook Gallery */}
      <GallerySection items={gallery} />

      {/* 10. Private List Newsletter */}
      <NewsletterSection />

      {/* 11. Contact Atelier */}
      <section id="contact" className={styles.contactSection}>
        <div className="container">
          <div className={styles.contactGrid}>
            <div className={styles.contactInfo}>
              <div className="accent-line-left" />
              <span className={styles.kicker}>Atelier Concierge</span>
              <h2>Private Appointments &amp; Custom Orders</h2>
              <p className={styles.contactDesc}>
                Whether commissioning bridal aso-ebi ensembles, executive
                kaftans, or international trunk sizing — our Lagos tailoring
                house responds within one business day.
              </p>

              <dl className={styles.contactDetails}>
                <div>
                  <dt>Studio</dt>
                  <dd>{business.studioAddress}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${business.brandEmail}`}>
                      {business.brandEmail}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Concierge Line</dt>
                  <dd>
                    <a href={`tel:${business.phoneDisplay.replace(/[^+\d]/g, "")}`}>
                      {business.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Atelier Hours</dt>
                  <dd>{business.atelierHours}</dd>
                </div>
              </dl>

              {business.whatsappNumber && (
                <div style={{ marginTop: "20px" }}>
                  <a
                    href={`https://wa.me/${business.whatsappNumber.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                      "Hello Zinora Fits Atelier, I would like to discuss a custom fitting or order."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-dark"
                  >
                    Chat with Atelier on WhatsApp
                  </a>
                </div>
              )}
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
