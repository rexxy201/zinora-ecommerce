"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { OrderItem, OrderStatus, PaymentStatus } from "@/lib/ops-store";
import { useStore } from "@/context/StoreContext";
import styles from "./track.module.css";

interface TrackedOrder {
  id: string;
  createdAt: string;
  customerName: string;
  city: string;
  country: string;
  items: OrderItem[];
  subtotalNGN: number;
  discountNGN: number;
  promoCode?: string;
  shippingNGN: number;
  totalNGN: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

interface TrackOrderClientProps {
  initialOrderId: string;
  whatsappNumber: string;
  brandEmail: string;
}

const STAGES: { status: OrderStatus; label: string; desc: string }[] = [
  {
    status: "Pending",
    label: "Order Logged",
    desc: "Atelier queue confirmed & fabric allocated",
  },
  {
    status: "Tailoring",
    label: "Bespoke Tailoring",
    desc: "Hand-cut & stitched in Lagos",
  },
  {
    status: "Shipped",
    label: "Dispatched",
    desc: "En route via Express courier",
  },
  {
    status: "Delivered",
    label: "Delivered",
    desc: "Arrived with client",
  },
];

export default function TrackOrderClient({
  initialOrderId,
  whatsappNumber,
  brandEmail,
}: TrackOrderClientProps) {
  const { format } = useStore();
  const [orderId, setOrderId] = useState(initialOrderId);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, email }),
      });

      const data = (await res.json()) as {
        order?: TrackedOrder;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error || "Order not found. Check ID and email.");
        return;
      }

      setOrder(data.order);
    } catch {
      setError("Network error while checking order status.");
    } finally {
      setLoading(false);
    }
  };

  const activeStageIndex = order
    ? STAGES.findIndex((s) => s.status === order.status)
    : -1;

  const digits = (whatsappNumber || "").replace(/[^\d]/g, "");

  return (
    <div className={styles.page}>
      <div className={styles.banner}>
        <div className="container">
          <div className="accent-line" />
          <span className={styles.eyebrow}>Atelier Fulfillment Tracker</span>
          <h1>Track Your Zinora Order</h1>
          <p className={styles.subtitle}>
            Enter your Order ID and the email used at checkout to see live
            tailoring and dispatch updates.
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: "32px", paddingBottom: "64px" }}>
        <form onSubmit={handleTrack} className={styles.formCard}>
          <div className={styles.field}>
            <label htmlFor="track-order-id">Order ID *</label>
            <input
              id="track-order-id"
              type="text"
              required
              placeholder="e.g. ZNR-8041"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="track-email">Billing Email *</label>
            <input
              id="track-email"
              type="email"
              required
              placeholder="Email address used at checkout"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%" }}
          >
            {loading ? "Locating Order..." : "Check Status"}
          </button>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </form>

        {order && (
          <div className={styles.resultCard} role="region" aria-label="Order Details">
            <div className={styles.resultHeader}>
              <div>
                <span className={styles.orderBadge}>{order.id}</span>
                <h2>For {order.customerName}</h2>
                <p className={styles.meta}>
                  Placed {new Date(order.createdAt).toLocaleDateString()} &bull;
                  Destination: {order.city} ({order.country})
                </p>
              </div>
              <div className={styles.statusGroup}>
                <span className={styles.payBadge}>{order.paymentStatus}</span>
                <span className={styles.stagePill}>{order.status}</span>
              </div>
            </div>

            {order.status === "Cancelled" ? (
              <div className={styles.cancelledBanner}>
                This order has been cancelled. Contact{" "}
                <a href={`mailto:${brandEmail}`}>{brandEmail}</a> if you need
                assistance.
              </div>
            ) : (
              <div className={styles.timeline}>
                {STAGES.map((stage, idx) => {
                  const done = activeStageIndex >= idx;
                  const current = activeStageIndex === idx;
                  return (
                    <div
                      key={stage.status}
                      className={`${styles.step} ${
                        done ? styles.stepDone : ""
                      } ${current ? styles.stepCurrent : ""}`}
                    >
                      <span className={styles.stepNum}>0{idx + 1}</span>
                      <div>
                        <div className={styles.stepLabel}>{stage.label}</div>
                        <div className={styles.stepDesc}>{stage.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className={styles.items}>
              {order.items.map((item, idx) => (
                <div key={`${item.slug}-${idx}`} className={styles.itemRow}>
                  <div className={styles.itemLeft}>
                    <div className={styles.itemThumb}>
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="54px"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <div>
                      <div className={styles.itemName}>{item.name}</div>
                      <div className={styles.itemMeta}>
                        {item.color} &bull; Size {item.size} &times;{" "}
                        {item.quantity}
                      </div>
                    </div>
                  </div>
                  <strong>{format(item.priceNGN * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className={styles.totals}>
              <div className={styles.totalsBreakdown}>
                <div className={styles.totalsLine}>
                  <span>Subtotal</span>
                  <span>{format(order.subtotalNGN)}</span>
                </div>
                {order.discountNGN > 0 && (
                  <div className={styles.totalsLine}>
                    <span>
                      Promo {order.promoCode ? `(${order.promoCode})` : ""}
                    </span>
                    <span>&minus;{format(order.discountNGN)}</span>
                  </div>
                )}
                <div className={styles.totalsLine}>
                  <span>Express Delivery</span>
                  <span>
                    {order.shippingNGN === 0
                      ? "Free"
                      : format(order.shippingNGN)}
                  </span>
                </div>
                <div className={styles.totalsGrand}>
                  <span>Total</span>
                  <strong>{format(order.totalNGN)}</strong>
                </div>
              </div>
              <div className={styles.totalsActions}>
                {digits && (
                  <a
                    href={`https://wa.me/${digits}?text=${encodeURIComponent(
                      `Hello Zinora Atelier, checking in on Order ${order.id}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-dark"
                  >
                    Message Atelier About This Order
                  </a>
                )}
                <Link href="/shop" className="link-underline">
                  Continue Exploring Collection
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
