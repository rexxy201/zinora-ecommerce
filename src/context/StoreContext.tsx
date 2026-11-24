"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useSyncExternalStore,
} from "react";
import { CurrencyCode, formatPrice } from "@/lib/currency";
import { Product } from "@/data/products";

export interface CartItem {
  id: string; // slug::color::size
  slug: string;
  name: string;
  priceNGN: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
}

interface StoreContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  format: (amountNGN: number) => string;
  cart: CartItem[];
  cartCount: number;
  subtotalNGN: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    product: Product,
    color: string,
    size: string,
    quantity?: number
  ) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (slug: string, productName?: string) => void;
  isWishlisted: (slug: string) => boolean;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "zinora_cart_v1";
const CURRENCY_KEY = "zinora_currency_v1";
const WISHLIST_KEY = "zinora_wishlist_v1";
const STORE_EVENT = "zinora-store-change";

const EMPTY_CART: CartItem[] = [];
const EMPTY_WISHLIST: string[] = [];

// Cached snapshots so useSyncExternalStore gets referentially stable values
let cachedCartRaw: string | null = null;
let cachedCartParsed: CartItem[] = EMPTY_CART;

let cachedWishlistRaw: string | null = null;
let cachedWishlistParsed: string[] = EMPTY_WISHLIST;

function subscribeStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function emitStoreChange() {
  window.dispatchEvent(new Event(STORE_EVENT));
}

function getCurrencySnapshot(): CurrencyCode {
  try {
    const val = window.localStorage.getItem(CURRENCY_KEY);
    if (val === "NGN" || val === "USD" || val === "GBP") return val;
  } catch {
    // Ignore storage errors
  }
  return "NGN";
}

function getCartSnapshot(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw === cachedCartRaw) return cachedCartParsed;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCartParsed = EMPTY_CART;
      return cachedCartParsed;
    }
    const parsed = JSON.parse(raw);
    cachedCartParsed = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedCartParsed;
  } catch {
    return EMPTY_CART;
  }
}

function getWishlistSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (raw === cachedWishlistRaw) return cachedWishlistParsed;
    cachedWishlistRaw = raw;
    if (!raw) {
      cachedWishlistParsed = EMPTY_WISHLIST;
      return cachedWishlistParsed;
    }
    const parsed = JSON.parse(raw);
    cachedWishlistParsed = Array.isArray(parsed) ? parsed : EMPTY_WISHLIST;
    return cachedWishlistParsed;
  } catch {
    return EMPTY_WISHLIST;
  }
}

function writeCart(next: CartItem[]) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(CART_KEY, raw);
    cachedCartRaw = raw;
    cachedCartParsed = next;
  } catch {
    // Ignore storage errors
  }
  emitStoreChange();
}

function writeWishlist(next: string[]) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(WISHLIST_KEY, raw);
    cachedWishlistRaw = raw;
    cachedWishlistParsed = next;
  } catch {
    // Ignore storage errors
  }
  emitStoreChange();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const currency = useSyncExternalStore<CurrencyCode>(
    subscribeStore,
    getCurrencySnapshot,
    () => "NGN"
  );
  const cart = useSyncExternalStore<CartItem[]>(
    subscribeStore,
    getCartSnapshot,
    () => EMPTY_CART
  );
  const wishlist = useSyncExternalStore<string[]>(
    subscribeStore,
    getWishlistSnapshot,
    () => EMPTY_WISHLIST
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const setCurrency = useCallback(
    (code: CurrencyCode) => {
      try {
        window.localStorage.setItem(CURRENCY_KEY, code);
      } catch {
        // Ignore storage errors
      }
      emitStoreChange();
      showToast(`Currency switched to ${code}`);
    },
    [showToast]
  );

  const format = useCallback(
    (amountNGN: number) => formatPrice(amountNGN, currency),
    [currency]
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback(
    (product: Product, color: string, size: string, quantity = 1) => {
      const id = `${product.slug}::${color}::${size}`;
      const prev = getCartSnapshot();
      const existing = prev.find((item) => item.id === id);
      const next = existing
        ? prev.map((item) =>
            item.id === id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [
            ...prev,
            {
              id,
              slug: product.slug,
              name: product.name,
              priceNGN: product.priceNGN,
              image: product.image,
              color,
              size,
              quantity,
            },
          ];
      writeCart(next);
      setIsCartOpen(true);
      showToast(`Added ${product.name} (${size}) to your bag`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((id: string, delta: number) => {
    const prev = getCartSnapshot();
    const next = prev
      .map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + delta } : item
      )
      .filter((item) => item.quantity > 0);
    writeCart(next);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    const prev = getCartSnapshot();
    writeCart(prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (slug: string, productName?: string) => {
      const prev = getWishlistSnapshot();
      const exists = prev.includes(slug);
      if (exists) {
        writeWishlist(prev.filter((s) => s !== slug));
        showToast(
          productName ? `Removed ${productName} from saved` : "Removed from saved"
        );
      } else {
        writeWishlist([...prev, slug]);
        showToast(productName ? `Saved ${productName}` : "Saved to wishlist");
      }
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (slug: string) => wishlist.includes(slug),
    [wishlist]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalNGN = cart.reduce(
    (sum, item) => sum + item.priceNGN * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        currency,
        setCurrency,
        format,
        cart,
        cartCount,
        subtotalNGN,
        isCartOpen,
        openCart,
        closeCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}
