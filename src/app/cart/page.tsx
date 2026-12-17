"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import {
  FLAT_SHIPPING_NGN,
  FREE_SHIPPING_THRESHOLD_NGN,
} from "@/lib/currency";
import styles from "./cart.module.css";

export default function CartPage() {
  const {
    cart,
    subtotalNGN,
    updateQuantity,
    removeFromCart,
    clearCart,
    format,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [discountRate, setDiscountRate] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const discountNGN = Math.round(subtotalNGN * discountRate);
  const shippingNGN =
    subtotalNGN === 0 || subtotalNGN >= FREE_SHIPPING_THRESHOLD_NGN
      ? 0
      : FLAT_SHIPPING_NGN;
  const totalNGN = subtotalNGN - discountNGN + shippingNGN;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === "ZINORA10") {
      setDiscountRate(0.1);
      showToast("Promo code ZINORA10 applied (10% off)");
    } else {
      showToast("Try code ZINORA10 for 10% off your first order");
    }
  };

  const handleCheckout = () => {
    setOrderPlaced(true);
    clearCart();
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <div className="accent-line-left" />
          <h1>Your Shopping Bag</h1>
        </div>

        {orderPlaced ? (
          <div className={styles.confirmed} role="status">
            <h2>Thank You for Your Order</h2>
            <p>
              Your demo order has been recorded. When you connect Paystack,
              Flutterwave, or Stripe, this button will launch your live payment
              session.
            </p>
            <Link href="/shop" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        ) : cart.length === 0 ? (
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
        ) : (
          <div className={styles.grid}>
            <div className={styles.itemsList}>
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
                      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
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
              {discountNGN > 0 && (
                <div className={styles.summaryRow}>
                  <span>Promo (ZINORA10)</span>
                  <span>−{format(discountNGN)}</span>
                </div>
              )}
              <div className={styles.summaryRow}>
                <span>Lagos Express Delivery</span>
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
                  placeholder="Promo code (try ZINORA10)"
                  className={styles.promoInput}
                />
                <button type="submit" className={styles.promoBtn}>
                  Apply
                </button>
              </form>
              {discountRate > 0 && (
                <span className={styles.promoApplied}>
                  10% discount applied
                </span>
              )}

              <button
                id="checkout-button"
                type="button"
                onClick={handleCheckout}
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "6px" }}
              >
                Proceed to Checkout
              </button>
              <p className={styles.paymentNote}>
                Ready for Paystack, Flutterwave, and Stripe checkout
                integration. Free Lagos delivery on orders over{" "}
                {format(FREE_SHIPPING_THRESHOLD_NGN)}.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
