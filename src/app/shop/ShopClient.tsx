"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";
import styles from "./shop.module.css";

export type ShopFilterTab = "all" | Category | "saved";
type SortOption = "featured" | "price-asc" | "price-desc";

const BATCH_SIZE = 8;

interface ShopClientProps {
  products: Product[];
  initialTab: ShopFilterTab;
  initialQuery?: string;
}

export default function ShopClient({
  products,
  initialTab,
  initialQuery = "",
}: ShopClientProps) {
  const router = useRouter();
  const { wishlist, isWishlisted } = useStore();
  const [activeTab, setActiveTab] = useState<ShopFilterTab>(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = products.filter((p) => {
      if (activeTab === "saved") {
        if (!isWishlisted(p.slug)) return false;
      } else if (activeTab !== "all" && p.category !== activeTab) {
        return false;
      }

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceNGN - b.priceNGN);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceNGN - a.priceNGN);
    }
    return [...list].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [products, activeTab, query, sortBy, isWishlisted]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + BATCH_SIZE, filteredProducts.length)
          );
        }
      },
      { rootMargin: "260px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, filteredProducts.length]);

  const syncUrl = (nextTab: ShopFilterTab, nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextTab === "saved") {
      params.set("saved", "1");
    } else if (nextTab !== "all") {
      params.set("category", nextTab);
    }
    if (nextQuery.trim()) {
      params.set("q", nextQuery.trim());
    }
    const qs = params.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const handleTabChange = (nextTab: ShopFilterTab) => {
    setActiveTab(nextTab);
    setVisibleCount(BATCH_SIZE);
    syncUrl(nextTab, query);
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setVisibleCount(BATCH_SIZE);
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSortBy(nextSort);
    setVisibleCount(BATCH_SIZE);
  };

  const handleResetFilters = () => {
    setActiveTab("all");
    setQuery("");
    setSortBy("featured");
    setVisibleCount(BATCH_SIZE);
    router.replace("/shop", { scroll: false });
  };

  const tabs: { id: ShopFilterTab; label: string }[] = [
    { id: "all", label: "All Pieces" },
    { id: "men", label: "Men" },
    { id: "women", label: "Women" },
    { id: "children", label: "Children" },
    { id: "saved", label: `Saved (${wishlist.length})` },
  ];

  const headingTitle =
    activeTab === "saved"
      ? "Saved Wishlist"
      : activeTab === "men"
      ? "Men's Tailoring"
      : activeTab === "women"
      ? "Women's Couture"
      : activeTab === "children"
      ? "Children's Heritage"
      : "The Zinora Archive";

  return (
    <div className={styles.page}>
      <section className={styles.banner}>
        <div className="container">
          <div className="accent-line" />
          <span className={styles.eyebrow}>Handcrafted in Lagos, Nigeria</span>
          <h1>{headingTitle}</h1>
          <p className={styles.subtitle}>
            Scroll seamlessly through contemporary kaftans, silk boubous, and
            bespoke Nigerian garments.
          </p>
        </div>
      </section>

      <section className={styles.controlsSection}>
        <div className="container">
          <div className={styles.controlsBar}>
            <div
              className={`${styles.pills} no-scrollbar`}
              role="tablist"
              aria-label="Collection categories"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={`${styles.pill} ${
                      isActive ? styles.pillActive : ""
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className={styles.searchSort}>
              <label htmlFor="shop-search-input" className="sr-only">
                Search pieces
              </label>
              <input
                id="shop-search-input"
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Search kaftan, boubou, silk..."
                className={styles.searchInput}
              />

              <label htmlFor="shop-sort-select" className="sr-only">
                Sort pieces
              </label>
              <select
                id="shop-sort-select"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
                className={styles.sortSelect}
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className={styles.countMeta}>
            <span>
              Showing {visibleProducts.length} of {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "piece" : "pieces"}
            </span>
          </div>
        </div>
      </section>

      <section className={styles.catalogSection}>
        <div className="container">
          {filteredProducts.length === 0 ? (
            <div className={styles.emptyState}>
              <div className="accent-line" />
              <h3>
                {activeTab === "saved"
                  ? "No Saved Pieces Yet"
                  : "No Matching Pieces"}
              </h3>
              <p>
                {activeTab === "saved"
                  ? "Select the heart icon on any piece while browsing to curate your personal Zinora wishlist."
                  : "Try clearing your search term or switching to another Zinora collection."}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-primary"
              >
                View All Pieces
              </button>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {visibleProducts.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>

              <div ref={sentinelRef} className={styles.scrollSentinel}>
                {hasMore ? (
                  <span className={styles.loadingMore}>
                    Loading more tailored pieces&hellip;
                  </span>
                ) : (
                  <span className={styles.endNote}>
                    You&apos;ve viewed all {filteredProducts.length}{" "}
                    {filteredProducts.length === 1 ? "piece" : "pieces"} in this
                    selection
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
