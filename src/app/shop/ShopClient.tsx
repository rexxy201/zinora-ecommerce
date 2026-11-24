"use client";

import React, { useMemo, useState } from "react";
import { Category, Product } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import styles from "./shop.module.css";

interface ShopClientProps {
  products: Product[];
  initialCategory?: string;
}

const CATEGORIES: { value: "all" | Category; label: string }[] = [
  { value: "all", label: "All Pieces" },
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "children", label: "Children" },
];

type SortOption = "featured" | "price-asc" | "price-desc";

export default function ShopClient({
  products,
  initialCategory,
}: ShopClientProps) {
  const validInitial =
    initialCategory === "men" ||
    initialCategory === "women" ||
    initialCategory === "children"
      ? initialCategory
      : "all";

  const [category, setCategory] = useState<"all" | Category>(validInitial);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = category === "all" || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceNGN - b.priceNGN);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceNGN - a.priceNGN);
    }
    return list;
  }, [products, category, query, sortBy]);

  return (
    <div className={styles.page}>
      <div className={styles.banner}>
        <div className="container">
          <div className="gold-line" />
          <h1>
            {category === "all"
              ? "The Zinora Collection"
              : `${category.charAt(0).toUpperCase() + category.slice(1)}'s Collection`}
          </h1>
          <p>
            Tailored African luxury for every generation. Switch currencies
            anytime in the navigation bar.
          </p>
        </div>
      </div>

      <div className="container">
        <div className={styles.controls}>
          <div className={styles.tabs} role="tablist" aria-label="Categories">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                role="tab"
                aria-selected={category === c.value}
                onClick={() => setCategory(c.value)}
                className={`${styles.tab} ${
                  category === c.value ? styles.tabActive : ""
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className={styles.rightControls}>
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <input
              id="shop-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kaftans, gowns, linen..."
              className={styles.searchInput}
            />

            <label htmlFor="shop-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className={styles.sortSelect}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className={styles.metaRow}>
          <span>
            Showing <strong>{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "piece" : "pieces"}
          </span>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              style={{
                background: "none",
                border: "none",
                textDecoration: "underline",
                color: "var(--charcoal)",
              }}
            >
              Clear search
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <h2>No pieces match your filter</h2>
            <p>Try clearing your search or browsing another collection.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
