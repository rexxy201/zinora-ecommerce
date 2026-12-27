"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import styles from "./cart.module.css";

interface AppliedPromo {
  code: string;
  discountPercent: number;
}

interface ConfirmedOrder {
  id: string;
  customerName: string;
  email?: string;
  totalNGN: number;
  paymentStatus?: string;
}

export default function CartPage() {
  const {
    cart,
    currency,
    subtotalNGN,
    storeSettings,
    updateQuantity,
    removeFromCart,
    clearCart,
    format,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoChecking, setPromoChecking] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [countryOverride, setCountryOverride] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );
  const [pendingRef, setPendingRef] = useState<string | null>(null);
  const [verifyingRef, setVerifyingRef] = useState(false);

  const defaultCountry =
    currency === "GBP" ? "GB" : currency === "USD" ? "US" : "NG";
  const country = countryOverride ?? defaultCountry;

  const verifyReference = useCallback(
    async (ref: string) => {
      setVerifyingRef(true);
      setCheckoutError(null);
      try {
        const res = await fetch(
          `/api/payments/paystack/verify?reference=${encodeURIComponent(ref)}`,
          { cache: "no-store" }
        );
        const data = (await res.json().catch(() => null)) as {
          verified?: boolean;
          order?: ConfirmedOrder;
          error?: string;
        } | null;

        if (res.ok && data?.verified && data.order) {
          setConfirmedOrder(data.order);
          setPendingRef(null);
          clearCart();
          showToast(`Payment confirmed for ${data.order.id}`);
          window.history.replaceState({}, "", "/cart");
        } else {
          setPendingRef(ref);
          setCheckoutError(
            data?.error ||
              "Payment was not confirmed yet. You can retry verification below."
          );
        }
      } catch {
        setPendingRef(ref);
        setCheckoutError("Unable to verify payment status right now.");
      } finally {
        setVerifyingRef(false);
      }
    },
    [clearCart, showToast]
  );

  // Verify Paystack return redirect (?reference=...) asynchronously
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ref = (params.get("reference") || params.get("trxref") || "").trim();
    if (!ref) return;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        void verifyReference(ref);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [verifyReference]);

  const discountRate = appliedPromo ? appliedPromo.discountPercent / 100 : 0;
  const discountNGN = Math.round(subtotalNGN * discountRate);
  const shippingNGN =
    subtotalNGN === 0 ||
    subtotalNGN >= storeSettings.freeShippingThresholdNGN
      ? 0
      : storeSettings.flatShippingNGN;
  const totalNGN = Math.max(0, subtotalNGN - discountNGN + shippingNGN);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = promoInput.trim();
    if (!raw) return;
    setPromoChecking(true);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: raw }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        discountPercent?: number;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.code || !data.discountPercent) {
        setAppliedPromo(null);
        showToast(data.error || "Promo code not valid (try ZINORA10)");
        return;
      }
      setAppliedPromo({
        code: data.code,
        discountPercent: data.discountPercent,
      });
      showToast(
        `Promo ${data.code} applied (${data.discountPercent}% off)`
      );
    } catch {
      showToast("Unable to verify promo code right now.");
    } finally {
      setPromoChecking(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    if (cart.length === 0 || verifyingRef) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          city,
          country,
          address,
          notes,
          currency,
          promoCode: appliedPromo?.code,
          items: cart.map((item) => ({
            slug: item.slug,
            color: item.color,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: ConfirmedOrder;
        payment?: { authorizationUrl?: string } | null;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setCheckoutError(
          data.error || "Please complete all required delivery details."
        );
        return;
      }

      if (data.payment?.authorizationUrl) {
        window.location.href = data.payment.authorizationUrl;
        return;
      }

      setConfirmedOrder(data.order);
      clearCart();
      showToast(`Order ${data.order.id} recorded with our Lagos atelier`);
    } catch {
      setCheckoutError("Network error recording your order. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (storeSettings.business.whatsappNumber || "").replace(
    /[^\d]/g,
    ""
  );

  const showNgnSettlementNotice =
    storeSettings.paystackEnabled &&
    storeSettings.paystackCurrencyMode === "ngn" &&
    currency !== "NGN";

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div className="accent-line-left" />
          <h1>Your Shopping Bag</h1>
        </div>

        {verifyingRef && (
          <div className={styles.confirmed} role="status">
            <span className={styles.orderTag}>Verifying Payment</span>
            <h2>Confirming Your Paystack Transaction&hellip;</h2>
            <p>
              Please hold for a moment while we confirm your payment with the
              Lagos atelier. Do not submit a second order.
            </p>
          </div>
        )}

        {!verifyingRef && confirmedOrder ? (
          <div className={styles.confirmed} role="status">
            <span className={styles.orderTag}>{confirmedOrder.id}</span>
            <h2>
              {confirmedOrder.paymentStatus === "Paid"
                ? "Payment Confirmed & Order Received"
                : "Thank You for Your Order"}
            </h2>
            <p>
              Thank you, <strong>{confirmedOrder.customerName}</strong>. Your
              order for <strong>{format(confirmedOrder.totalNGN)}</strong> has
              been recorded with the Lagos atelier
              {confirmedOrder.email ? (
                <>
                  {" "}
                  and sent to <strong>{confirmedOrder.email}</strong>
                </>
              ) : null}
              .
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                justifyContent: "center",
              }}
            >
              <Link
                href={`/track?order=${encodeURIComponent(confirmedOrder.id)}`}
                className="btn btn-primary"
              >
                Track Order Status
              </Link>
              {whatsappDigits && (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Hello Zinora Atelier, confirming my order ${confirmedOrder.id}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-dark"
                >
                  Confirm on WhatsApp
                </a>
              )}
            </div>
          </div>
        ) : !verifyingRef && cart.length === 0 ? (
          <div className={styles.empty}>
            <h2>Your bag is currently empty</h2>
            <p>
              Discover our latest kaftans, silk gowns, adire two-pieces, and
              children&apos;s celebration sets.
            </p>
            <Link href="/shop" className="btn btn-primary">
              Explore Collection
            </Link>
          </div>
        ) : !verifyingRef ? (
          <div className={styles.grid}>
            <div className={styles.itemsList}>
              {pendingRef && checkoutError && (
                <div className={styles.verifyAlert} role="alert">
                  <p>{checkoutError}</p>
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={() => void verifyReference(pendingRef)}
                  >
                    Retry Verification
                  </button>
                </div>
              )}

              {cart.map((item) => (
                <div key={item.id} className={styles.row}>
                  <Link
                    href={`/products/${item.slug}`}
                    className={styles.thumb}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="112px"
                      style={{ objectFit: "cover" }}
                    />
                  </Link>
                  <div className={styles.rowInfo}>
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className={styles.rowTitle}
                      >
                        {item.name}
                      </Link>
                      <div className={styles.rowMeta}>
                        Color: {item.color} · Size: {item.size}
                      </div>
                    </div>
                    <div className={styles.rowControls}>
                      <div
                        style={{
                          display: "flex",
                          gap: "16px",
                          alignItems: "center",
                        }}
                      >
                        <div className={styles.qtyBox}>
                          <button
                            type="button"
                            className={styles.qtyBtn}
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            −
                          </button>
                          <span className={styles.qtyVal}>{item.quantity}</span>
                          <button
                            type="button"
                            className={styles.qtyBtn}
                            disabled={item.quantity >= 50}
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => removeFromCart(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                      <span className={styles.rowPrice}>
                        {format(item.priceNGN * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className={styles.summary}>
              <h2>Order Summary</h2>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{format(subtotalNGN)}</span>
              </div>
              {discountNGN > 0 && appliedPromo && (
                <div className={styles.summaryRow}>
                  <span>
                    Promo ({appliedPromo.code} · {appliedPromo.discountPercent}
                    %)
                  </span>
                  <span>−{format(discountNGN)}</span>
                </div>
              )}
              <div className={styles.summaryRow}>
                <span>Express Delivery</span>
                <span>{shippingNGN === 0 ? "Free" : format(shippingNGN)}</span>
              </div>
              <div className={styles.summaryTotal}>
                <span>Total</span>
                <span>{format(totalNGN)}</span>
              </div>

              <form onSubmit={handleApplyPromo} className={styles.promoForm}>
                <label htmlFor="promo-code" className="sr-only">
                  Promo code
                </label>
                <input
                  id="promo-code"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. ZINORA10)"
                  className={styles.promoInput}
                />
                <button
                  type="submit"
                  disabled={promoChecking}
                  className={styles.promoBtn}
                >
                  {promoChecking ? "..." : "Apply"}
                </button>
              </form>
              {appliedPromo && (
                <div className={styles.promoAppliedRow}>
                  <span className={styles.promoApplied}>
                    {appliedPromo.code} applied ({appliedPromo.discountPercent}%
                    off)
                  </span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput("");
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Client & Delivery Details */}
              <form onSubmit={handleCheckout} className={styles.checkoutForm}>
                <div className={styles.checkoutHeading}>
                  Client &amp; Delivery Details
                </div>

                <div className={styles.checkoutField}>
                  <label htmlFor="checkout-name">Full Name *</label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={styles.checkoutInput}
                  />
                </div>

                <div className={styles.checkoutRow}>
                  <div className={styles.checkoutField}>
                    <label htmlFor="checkout-email">Email Address *</label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={styles.checkoutInput}
                    />
                  </div>
                  <div className={styles.checkoutField}>
                    <label htmlFor="checkout-phone">Phone / WhatsApp *</label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+234..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={styles.checkoutInput}
                    />
                  </div>
                </div>

                <div className={styles.checkoutRow}>
                  <div className={styles.checkoutField}>
                    <label htmlFor="checkout-city">City / State *</label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      autoComplete="address-level2"
                      placeholder="City / State"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={styles.checkoutInput}
                    />
                  </div>
                  <div className={styles.checkoutField}>
                    <label htmlFor="checkout-country">Destination *</label>
                    <select
                      id="checkout-country"
                      value={country}
                      onChange={(e) => setCountryOverride(e.target.value)}
                      className={styles.checkoutInput}
                    >
                      <option value="NG">Nigeria</option>
                      <option value="GB">United Kingdom</option>
                      <option value="JE">UK Territory</option>
                      <option value="US">United States</option>
                      <option value="OTHER">International</option>
                    </select>
                  </div>
                </div>

                <div className={styles.checkoutField}>
                  <label htmlFor="checkout-address">Street Address *</label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    autoComplete="street-address"
                    placeholder="Street Delivery Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className={styles.checkoutInput}
                  />
                </div>

                <div className={styles.checkoutField}>
                  <label htmlFor="checkout-notes">
                    Tailoring / Fit Notes (Optional)
                  </label>
                  <textarea
                    id="checkout-notes"
                    rows={2}
                    placeholder="Sleeve length, hem preference, event date..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className={styles.checkoutInput}
                  />
                </div>

                {showNgnSettlementNotice && (
                  <p className={styles.settlementNote}>
                    Card checkout settles securely in Nigerian Naira (₦
                    {totalNGN.toLocaleString("en-NG")}) via Paystack.
                  </p>
                )}

                {checkoutError && !pendingRef && (
                  <p className={styles.checkoutError}>{checkoutError}</p>
                )}

                <button
                  id="checkout-button"
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "4px" }}
                >
                  {submitting
                    ? "Processing..."
                    : storeSettings.paystackEnabled
                      ? "Pay Securely with Paystack"
                      : "Place Order"}
                </button>
              </form>

              <p className={styles.paymentNote}>
                Free Lagos delivery on orders over{" "}
                {format(storeSettings.freeShippingThresholdNGN)}. Need help?{" "}
                <Link href="/policies" style={{ textDecoration: "underline" }}>
                  Delivery &amp; Returns Policy
                </Link>
                .
              </p>
            </aside>
          </div>
        ) : null}
      </div>
    </div>
  );
}
