"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import type { Category, Product } from "@/data/products";
import type { CurrencyCode } from "@/lib/currency";
import type { HeroSlide } from "@/lib/content-store";
import type { ContactInquiry, OrderRecord } from "@/lib/ops-store";
import styles from "../admin.module.css";

type Timeframe = "7D" | "30D" | "90D" | "All";

interface OverviewSectionProps {
  orders: OrderRecord[];
  products: Product[];
  heroSlides: HeroSlide[];
  inquiries: ContactInquiry[];
  currency: CurrencyCode;
  format: (amountNGN: number) => string;
  onNavigate: (
    tab:
      | "overview"
      | "orders"
      | "hero"
      | "products"
      | "collections"
      | "gallery"
      | "inbox"
      | "settings"
      | "media"
  ) => void;
}

export default function OverviewSection({
  orders,
  products,
  heroSlides,
  inquiries,
  currency,
  format,
  onNavigate,
}: OverviewSectionProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>("30D");
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);
  const [nowMs] = useState(() => Date.now());

  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status !== "Cancelled" &&
          o.paymentStatus !== "Refunded" &&
          o.paymentStatus !== "Pending Payment"
      ),
    [orders]
  );

  const periodOrders = useMemo(() => {
    if (timeframe === "All") return activeOrders;
    const days = timeframe === "7D" ? 7 : timeframe === "30D" ? 30 : 90;
    const cutoff = nowMs - days * 86400000;
    return activeOrders.filter((o) => {
      const t = Date.parse(o.createdAt);
      return Number.isNaN(t) || t >= cutoff;
    });
  }, [activeOrders, timeframe, nowMs]);

  const totalRevenueNGN = useMemo(
    () => periodOrders.reduce((s, o) => s + o.totalNGN, 0),
    [periodOrders]
  );

  const avgOrderNGN =
    periodOrders.length > 0
      ? Math.round(totalRevenueNGN / periodOrders.length)
      : 0;

  const lowStockCount = useMemo(
    () =>
      products.filter(
        (p) =>
          p.inStock === false ||
          (typeof p.stockCount === "number" && p.stockCount <= 3)
      ).length,
    [products]
  );

  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === "New").length,
    [inquiries]
  );

  const chartSeries = useMemo(() => {
    const bucketCount = timeframe === "7D" ? 7 : timeframe === "30D" ? 4 : 6;
    const buckets: { label: string; revenueNGN: number; count: number }[] = [];

    if (timeframe === "7D") {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(nowMs - i * 86400000);
        const dayKey = d.toISOString().slice(0, 10);
        const label = d.toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        });
        const dayOrders = periodOrders.filter(
          (o) => o.createdAt.slice(0, 10) === dayKey
        );
        buckets.push({
          label,
          revenueNGN: dayOrders.reduce((s, o) => s + o.totalNGN, 0),
          count: dayOrders.length,
        });
      }
      return buckets;
    }

    const totalDays = timeframe === "30D" ? 30 : 90;
    const spanDays = Math.ceil(totalDays / bucketCount);
    for (let b = bucketCount - 1; b >= 0; b--) {
      const startMs = nowMs - (b + 1) * spanDays * 86400000;
      const endMs = nowMs - b * spanDays * 86400000;
      const matched = periodOrders.filter((o) => {
        const t = Date.parse(o.createdAt);
        return !Number.isNaN(t) && t >= startMs && t < endMs + 1000;
      });
      const label =
        timeframe === "30D"
          ? `Wk ${bucketCount - b}`
          : new Date(endMs).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            });
      buckets.push({
        label,
        revenueNGN: matched.reduce((s, o) => s + o.totalNGN, 0),
        count: matched.length,
      });
    }
    return buckets;
  }, [periodOrders, timeframe, nowMs]);

  const activeBarIdx =
    selectedBarIdx !== null && selectedBarIdx < chartSeries.length
      ? selectedBarIdx
      : chartSeries.length - 1;
  const activePoint = chartSeries[activeBarIdx] || {
    label: "-",
    revenueNGN: 0,
    count: 0,
  };

  const maxBarNGN = Math.max(...chartSeries.map((c) => c.revenueNGN), 1);

  const geoBreakdown = useMemo(() => {
    const groups: { code: CurrencyCode; label: string; revenueNGN: number }[] =
      [
        { code: "NGN", label: "Nigeria (NGN ₦)", revenueNGN: 0 },
        { code: "GBP", label: "UK & Territories (GBP £)", revenueNGN: 0 },
        { code: "USD", label: "US & International (USD $)", revenueNGN: 0 },
      ];
    for (const ord of periodOrders) {
      const match = groups.find((g) => g.code === ord.currency) || groups[0];
      match.revenueNGN += ord.totalNGN;
    }
    const denom = totalRevenueNGN || 1;
    return groups.map((g) => ({
      ...g,
      pct: Math.round((g.revenueNGN / denom) * 100),
    }));
  }, [periodOrders, totalRevenueNGN]);

  const topProducts = useMemo(() => {
    const tally = new Map<
      string,
      { name: string; image: string; category?: Category; units: number; rev: number }
    >();
    for (const ord of activeOrders) {
      for (const item of ord.items) {
        const cur = tally.get(item.slug) || {
          name: item.name,
          image: item.image,
          units: 0,
          rev: 0,
        };
        cur.units += item.quantity;
        cur.rev += item.priceNGN * item.quantity;
        tally.set(item.slug, cur);
      }
    }
    return [...tally.entries()]
      .sort((a, b) => b[1].rev - a[1].rev)
      .slice(0, 4)
      .map(([slug, data]) => ({ slug, ...data }));
  }, [activeOrders]);

  const chartW = 560;
  const chartH = 190;
  const padX = 28;
  const stepW = (chartW - padX * 2) / Math.max(1, chartSeries.length);
  const barW = Math.min(44, stepW * 0.56);

  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Atelier Telemetry</span>
          <h2 className={styles.sectionHeading}>Executive Overview</h2>
        </div>

        <div className={styles.pills} role="group" aria-label="Timeframe">
          {(["7D", "30D", "90D", "All"] as Timeframe[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => {
                setTimeframe(tf);
                setSelectedBarIdx(null);
              }}
              className={`${styles.pill} ${
                timeframe === tf ? styles.pillActive : ""
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Gross Revenue ({timeframe})</span>
          <span className={styles.kpiValue}>{format(totalRevenueNGN)}</span>
          <span className={`${styles.kpiMeta} ${styles.kpiPositive}`}>
            {periodOrders.length} confirmed{" "}
            {periodOrders.length === 1 ? "order" : "orders"}
          </span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Average Bag Value</span>
          <span className={styles.kpiValue}>{format(avgOrderNGN)}</span>
          <span className={`${styles.kpiMeta} ${styles.kpiAccent}`}>
            {orders.filter((o) => o.status === "Pending" || o.status === "Tailoring").length}{" "}
            active in atelier pipeline
          </span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Catalog &amp; Hero</span>
          <span className={styles.kpiValue}>{products.length} Pieces</span>
          <span className={styles.kpiMeta}>
            {heroSlides.length} hero slides
            {lowStockCount > 0 ? ` · ${lowStockCount} low/out` : " · All stocked"}
          </span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Inbox &amp; Currency</span>
          <span className={`${styles.kpiValue} ${styles.kpiAccent}`}>
            {currency}
          </span>
          <span className={styles.kpiMeta}>
            {newInquiriesCount} new{" "}
            {newInquiriesCount === 1 ? "inquiry" : "inquiries"} awaiting reply
          </span>
        </div>
      </div>

      {/* SVG Revenue Chart + Geo-Currency Mix */}
      <div className={styles.overviewSplit}>
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <div>
              <span className={styles.kicker}>Revenue Trajectory ({timeframe})</span>
              <h3>
                {activePoint.label}:{" "}
                <span style={{ color: "var(--accent)" }}>
                  {format(activePoint.revenueNGN)}
                </span>{" "}
                <span
                  style={{
                    fontSize: "13px",
                    color: "var(--muted)",
                    fontFamily: "inherit",
                  }}
                >
                  &bull; {activePoint.count}{" "}
                  {activePoint.count === 1 ? "order" : "orders"}
                </span>
              </h3>
            </div>
            <span style={{ fontSize: "12px", color: "var(--muted)" }}>
              Click bar to inspect
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className={styles.chartSvg}
            role="img"
            aria-label="Order revenue bar chart"
          >
            <line
              x1="20"
              y1="22"
              x2={chartW - 20}
              y2="22"
              stroke="#e5e1ec"
              strokeDasharray="4 4"
            />
            <line
              x1="20"
              y1="85"
              x2={chartW - 20}
              y2="85"
              stroke="#e5e1ec"
              strokeDasharray="4 4"
            />
            <line x1="20" y1="148" x2={chartW - 20} y2="148" stroke="#e5e1ec" />

            {chartSeries.map((pt, idx) => {
              const barH =
                pt.revenueNGN > 0
                  ? Math.max(16, Math.round((pt.revenueNGN / maxBarNGN) * 126))
                  : 6;
              const x = padX + idx * stepW + (stepW - barW) / 2;
              const y = 148 - barH;
              const isSel = idx === activeBarIdx;
              return (
                <g
                  key={pt.label}
                  role="button"
                  tabIndex={0}
                  aria-label={`${pt.label}: ${format(pt.revenueNGN)}, ${pt.count} orders`}
                  aria-pressed={isSel}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedBarIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedBarIdx(idx);
                    }
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    fill={
                      isSel
                        ? "#6d28d9"
                        : pt.revenueNGN > 0
                          ? "#ddd6fe"
                          : "#e5e1ec"
                    }
                  />
                  <text
                    x={x + barW / 2}
                    y="172"
                    textAnchor="middle"
                    fill={isSel ? "#111111" : "#6c6775"}
                    fontSize="12"
                    fontWeight={isSel ? "700" : "500"}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Geo-Currency Split + Quick Shortcuts */}
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h3>Geo-Currency Mix</h3>
            <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>
              By client region
            </span>
          </div>

          <div className={styles.listStack}>
            {geoBreakdown.map((g) => (
              <div key={g.code} className={styles.geoRow}>
                <div className={styles.geoTop}>
                  <span>{g.label}</span>
                  <strong style={{ color: "var(--accent)" }}>{g.pct}%</strong>
                </div>
                <div className={styles.geoTrack}>
                  <div
                    className={styles.geoFill}
                    style={{ width: `${g.pct}%` }}
                  />
                </div>
                <span style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                  {format(g.revenueNGN)} attributed
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              paddingTop: "12px",
              borderTop: "1px solid var(--border)",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
            }}
          >
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => onNavigate("hero")}
            >
              Edit Hero Slides
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => onNavigate("orders")}
            >
              Manage Orders
            </button>
          </div>
        </div>
      </div>

      {/* Top Pieces & Recent Orders Snapshot */}
      <div className={styles.overviewSplit}>
        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h3>Recent Atelier Orders</h3>
            <button
              type="button"
              className="link-underline"
              onClick={() => onNavigate("orders")}
            >
              View All ({orders.length})
            </button>
          </div>

          <div className={styles.listStack}>
            {orders.slice(0, 4).map((ord) => (
              <div
                key={ord.id}
                style={{
                  padding: "10px 12px",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "13px", fontWeight: 600 }}>
                    {ord.id} &bull; {ord.customerName}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {ord.city} ({ord.currency}) &bull; {ord.items.length}{" "}
                    {ord.items.length === 1 ? "item" : "items"}
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "var(--ink)",
                    }}
                  >
                    {format(ord.totalNGN)}
                  </div>
                  <span className={styles.statusBadge}>{ord.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.panelCard}>
          <div className={styles.panelHeader}>
            <h3>Top Pieces</h3>
            <button
              type="button"
              className="link-underline"
              onClick={() => onNavigate("products")}
            >
              Catalog ({products.length})
            </button>
          </div>

          <div className={styles.listStack}>
            {topProducts.map((tp, idx) => (
              <div
                key={tp.slug}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "var(--accent)",
                    width: "22px",
                  }}
                >
                  0{idx + 1}
                </span>
                <div
                  style={{
                    position: "relative",
                    width: "44px",
                    height: "56px",
                    border: "1px solid var(--border)",
                    flexShrink: 0,
                  }}
                >
                  <Image
                    src={tp.image}
                    alt={tp.name}
                    fill
                    sizes="44px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {tp.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {tp.units} sold
                  </div>
                </div>
                <strong style={{ fontSize: "12.5px" }}>
                  {format(tp.rev)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
