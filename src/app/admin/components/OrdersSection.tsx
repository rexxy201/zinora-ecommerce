"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/lib/ops-store";
import styles from "../admin.module.css";

interface OrdersSectionProps {
  orders: OrderRecord[];
  format: (amountNGN: number) => string;
  onUpdateOrder: (
    id: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => Promise<void>;
  onDeleteOrder: (id: string) => Promise<void>;
}

const STATUSES: ("All" | OrderStatus)[] = [
  "All",
  "Pending",
  "Tailoring",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function OrdersSection({
  orders,
  format,
  onUpdateOrder,
  onDeleteOrder,
}: OrdersSectionProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== "All" && ord.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ord.id.toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.email.toLowerCase().includes(q) ||
        ord.city.toLowerCase().includes(q) ||
        ord.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, query]);

  const handlePatch = async (
    id: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    setUpdatingId(id);
    try {
      await onUpdateOrder(id, patch);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <div className={styles.sectionHeadRow}>
        <div>
          <span className={styles.kicker}>Client Fulfillment &amp; Payments</span>
          <h2 className={styles.sectionHeading}>
            Orders &amp; Bespoke Tailoring ({orders.length})
          </h2>
        </div>
      </div>

      <div className={styles.filterRow}>
        <div className={styles.pills} role="tablist" aria-label="Order statuses">
          {STATUSES.map((st) => {
            const count =
              st === "All"
                ? orders.length
                : orders.filter((o) => o.status === st).length;
            return (
              <button
                key={st}
                type="button"
                role="tab"
                aria-selected={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={`${styles.pill} ${
                  statusFilter === st ? styles.pillActive : ""
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search order ID, client, city..."
          className={styles.searchInput}
        />
      </div>

      {filtered.length === 0 ? (
        <div className={styles.panelCard}>
          <p style={{ color: "var(--muted)", fontSize: "14px" }}>
            No orders match the current filter.
          </p>
        </div>
      ) : (
        <div className={styles.listStack}>
          {filtered.map((order) => (
            <article key={order.id} className={styles.orderCard}>
              <div className={styles.orderTop}>
                <div>
                  <span className={styles.orderId}>
                    {order.id} &bull; {order.currency}
                    {order.paymentProvider ? ` · ${order.paymentProvider}` : ""}
                  </span>
                  <div className={styles.orderClient}>{order.customerName}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "18px", fontWeight: 700 }}>
                    {format(order.totalNGN)}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "6px",
                      justifyContent: "flex-end",
                      marginTop: "4px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        padding: "3px 8px",
                        fontSize: "10.5px",
                        fontWeight: 600,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        background:
                          order.paymentStatus === "Paid"
                            ? "rgba(27, 107, 70, 0.12)"
                            : "var(--surface)",
                        color:
                          order.paymentStatus === "Paid"
                            ? "var(--success)"
                            : "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      {order.paymentStatus}
                    </span>
                    <span className={styles.statusBadge}>{order.status}</span>
                  </div>
                </div>
              </div>

              <div className={styles.orderMetaGrid}>
                <div>
                  <strong>Contact:</strong> {order.email} &bull; {order.phone}
                </div>
                <div>
                  <strong>Destination:</strong> {order.city} ({order.country})
                </div>
                <div>
                  <strong>Address:</strong> {order.address}
                </div>
                {order.promoCode && (
                  <div>
                    <strong>Promo Applied:</strong> {order.promoCode} (&minus;
                    {format(order.discountNGN)})
                  </div>
                )}
              </div>

              {order.notes && (
                <div
                  style={{
                    padding: "8px 12px",
                    background: "var(--accent-soft)",
                    borderLeft: "2px solid var(--accent)",
                    fontSize: "12.5px",
                  }}
                >
                  <strong>Tailoring Note:</strong> {order.notes}
                </div>
              )}

              <div className={styles.orderItems}>
                {order.items.map((item, i) => (
                  <div
                    key={`${order.id}-${item.slug}-${i}`}
                    className={styles.orderItemRow}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        minWidth: 0,
                      }}
                    >
                      <div
                        style={{
                          position: "relative",
                          width: "36px",
                          height: "46px",
                          border: "1px solid var(--border)",
                          flexShrink: 0,
                        }}
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="36px"
                          style={{ objectFit: "cover" }}
                        />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>
                          {item.color} &bull; Size {item.size} &times;{" "}
                          {item.quantity}
                        </div>
                      </div>
                    </div>
                    <strong>{format(item.priceNGN * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <div className={styles.orderFooter}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <label
                      htmlFor={`status-${order.id}`}
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "var(--muted)",
                      }}
                    >
                      Stage:
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handlePatch(order.id, {
                          status: e.target.value as OrderStatus,
                        })
                      }
                      style={{
                        padding: "7px 10px",
                        border: "1px solid var(--border)",
                        background: "var(--surface)",
                        fontSize: "12.5px",
                        fontWeight: 600,
                      }}
                    >
                      {(
                        [
                          "Pending",
                          "Tailoring",
                          "Shipped",
                          "Delivered",
                          "Cancelled",
                        ] as OrderStatus[]
                      ).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <label
                      htmlFor={`pay-${order.id}`}
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "var(--muted)",
                      }}
                    >
                      Payment:
                    </label>
                    <select
                      id={`pay-${order.id}`}
                      value={order.paymentStatus}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handlePatch(order.id, {
                          paymentStatus: e.target.value as PaymentStatus,
                        })
                      }
                      style={{
                        padding: "7px 10px",
                        border: "1px solid var(--border)",
                        background: "var(--surface)",
                        fontSize: "12.5px",
                        fontWeight: 600,
                      }}
                    >
                      {(
                        [
                          "Unpaid",
                          "Pending Payment",
                          "Paid",
                          "Refunded",
                        ] as PaymentStatus[]
                      ).map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <a
                    href={`mailto:${order.email.replace(/[?&]/g, "")}?subject=${encodeURIComponent(`Zinora Order ${order.id} Update`)}`}
                    className={styles.secondaryBtn}
                  >
                    Email Client
                  </a>
                  <button
                    type="button"
                    onClick={() => onDeleteOrder(order.id)}
                    className={styles.dangerBtn}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
