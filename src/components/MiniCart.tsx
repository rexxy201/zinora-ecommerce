"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import styles from "./MiniCart.module.css";

export default function MiniCart() {
  const {
    cart,
    cartCount,
    subtotalNGN,
    storeSettings,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    format,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const threshold = storeSettings.freeShippingThresholdNGN;
  const remainingNGN = Math.max(0, threshold - subtotalNGN);
  const progressPct =
    threshold > 0 ? Math.min(100, (subtotalNGN / threshold) * 100) : 100;

  return (
    <>
      <div
        className={styles.backdrop}
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        id="minicart-drawer"
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
      >
        <div className={styles.header}>
          <h2>Your Bag ({cartCount})</h2>
          <button
            type="button"
            onClick={closeCart}
            className={styles.closeBtn}
            aria-label="Close bag"
          >
            ×
          </button>
        </div>

        <div className={styles.shippingBar}>
          {remainingNGN === 0 ? (
            <span>
              You unlocked <strong>complimentary Lagos express delivery</strong>.
            </span>
          ) : (
            <span>
              Add <strong>{format(remainingNGN)}</strong> more for free Lagos
              delivery.
            </span>
          )}
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {cart.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyTitle}>Your bag is empty</div>
            <p>
              Explore our tailored menswear, womenswear, and children&apos;s
              collections crafted in Lagos.
            </p>
            <Link
              href="/shop"
              onClick={closeCart}
              className="btn btn-primary"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.items}>
              {cart.map((item) => (
                <div key={item.id} className={styles.item}>
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className={styles.thumb}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="78px"
                      style={{ objectFit: "cover" }}
                    />
                  </Link>
                  <div className={styles.details}>
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className={styles.itemName}
                      >
                        {item.name}
                      </Link>
                      <div className={styles.itemMeta}>
                        {item.color} · Size {item.size}
                      </div>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                    <div className={styles.itemBottom}>
                      <div className={styles.qtyControl}>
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
                      <span className={styles.price}>
                        {format(item.priceNGN * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.footer}>
              <div className={styles.subtotalRow}>
                <span>Subtotal</span>
                <span>{format(subtotalNGN)}</span>
              </div>
              <p className={styles.note}>
                Shipping and promo codes calculated at bag &amp; checkout.
              </p>
              <Link
                href="/cart"
                onClick={closeCart}
                className="btn btn-primary"
                style={{ width: "100%" }}
              >
                View Bag &amp; Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
