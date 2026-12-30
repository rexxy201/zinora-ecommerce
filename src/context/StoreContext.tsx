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
import {
  type BusinessProfile,
  CurrencyCode,
  DEFAULT_BUSINESS_PROFILE,
  DEFAULT_EXCHANGE_RATES,
  FLAT_SHIPPING_NGN,
  FREE_SHIPPING_THRESHOLD_NGN,
  formatPrice,
} from "@/lib/currency";
import { inferCurrencyFromBrowser } from "@/lib/geo-currency";
import { Product } from "@/data/products";

export type ThemeMode = "light" | "dark";

export interface PublicStoreSettings {
  freeShippingThresholdNGN: number;
  flatShippingNGN: number;
  ngnPerUSD: number;
  ngnPerGBP: number;
  business: BusinessProfile;
  paystackEnabled: boolean;
  paystackCurrencyMode: "ngn" | "multi";
}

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
  theme: ThemeMode;
  toggleTheme: () => void;
  storeSettings: PublicStoreSettings;
  refreshStoreSettings: () => Promise<void>;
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
  quickAddProduct: Product | null;
  openQuickAdd: (product: Product) => void;
  closeQuickAdd: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "zinora_cart_v1";
const CURRENCY_MANUAL_KEY = "zinora_currency_manual_v1";
const CURRENCY_AUTO_KEY = "zinora_currency_auto_v1";
const WISHLIST_KEY = "zinora_wishlist_v1";
const THEME_KEY = "zinora_theme_v1";
const STORE_EVENT = "zinora-store-change";

const EMPTY_CART: CartItem[] = [];
const EMPTY_WISHLIST: string[] = [];

let cachedCartRaw: string | null = null;
let cachedCartParsed: CartItem[] = EMPTY_CART;

let cachedWishlistRaw: string | null = null;
let cachedWishlistParsed: string[] = EMPTY_WISHLIST;

function isValidCurrency(val: string | null): val is CurrencyCode {
  return val === "NGN" || val === "USD" || val === "GBP";
}

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.id === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.image === "string" &&
    typeof item.color === "string" &&
    typeof item.size === "string" &&
    typeof item.priceNGN === "number" &&
    Number.isFinite(item.priceNGN) &&
    item.priceNGN >= 0 &&
    typeof item.quantity === "number" &&
    Number.isFinite(item.quantity) &&
    item.quantity > 0
  );
}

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
    const manual = window.localStorage.getItem(CURRENCY_MANUAL_KEY);
    if (isValidCurrency(manual)) return manual;
    const auto = window.localStorage.getItem(CURRENCY_AUTO_KEY);
    if (isValidCurrency(auto)) return auto;
  } catch {
    // Ignore storage errors
  }
  return inferCurrencyFromBrowser();
}

function getThemeSnapshot(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage errors
  }
  return "light";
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
    cachedCartParsed = Array.isArray(parsed)
      ? parsed.filter(isValidCartItem)
      : EMPTY_CART;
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
    cachedWishlistParsed = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_WISHLIST;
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

function normalizePublicSettings(
  data: Partial<PublicStoreSettings>
): PublicStoreSettings {
  return {
    freeShippingThresholdNGN:
      typeof data.freeShippingThresholdNGN === "number"
        ? data.freeShippingThresholdNGN
        : FREE_SHIPPING_THRESHOLD_NGN,
    flatShippingNGN:
      typeof data.flatShippingNGN === "number"
        ? data.flatShippingNGN
        : FLAT_SHIPPING_NGN,
    ngnPerUSD:
      typeof data.ngnPerUSD === "number" && data.ngnPerUSD > 0
        ? data.ngnPerUSD
        : DEFAULT_EXCHANGE_RATES.ngnPerUSD,
    ngnPerGBP:
      typeof data.ngnPerGBP === "number" && data.ngnPerGBP > 0
        ? data.ngnPerGBP
        : DEFAULT_EXCHANGE_RATES.ngnPerGBP,
    business: data.business
      ? { ...DEFAULT_BUSINESS_PROFILE, ...data.business }
      : DEFAULT_BUSINESS_PROFILE,
    paystackEnabled: Boolean(data.paystackEnabled),
    paystackCurrencyMode:
      data.paystackCurrencyMode === "multi" ? "multi" : "ngn",
  };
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
  const theme = useSyncExternalStore<ThemeMode>(
    subscribeStore,
    getThemeSnapshot,
    () => "light"
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [storeSettings, setStoreSettings] = useState<PublicStoreSettings>({
    freeShippingThresholdNGN: FREE_SHIPPING_THRESHOLD_NGN,
    flatShippingNGN: FLAT_SHIPPING_NGN,
    ngnPerUSD: DEFAULT_EXCHANGE_RATES.ngnPerUSD,
    ngnPerGBP: DEFAULT_EXCHANGE_RATES.ngnPerGBP,
    business: DEFAULT_BUSINESS_PROFILE,
    paystackEnabled: false,
    paystackCurrencyMode: "ngn",
  });
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [theme]);

  useEffect(() => {
    const customFavicon = (storeSettings.business.faviconUrl || "").trim();
    const existingCustom = document.querySelector<HTMLLinkElement>(
      'link[data-zinora-favicon="true"]'
    );
    const defaultIcon = document.querySelector<HTMLLinkElement>(
      'link[rel="icon"]:not([data-zinora-favicon])'
    );

    if (customFavicon) {
      if (existingCustom) {
        existingCustom.href = customFavicon;
      } else {
        const link = document.createElement("link");
        link.rel = "icon";
        link.setAttribute("data-zinora-favicon", "true");
        link.href = customFavicon;
        document.head.appendChild(link);
      }
      if (defaultIcon) {
        defaultIcon.href = customFavicon;
      }
    } else {
      if (existingCustom) {
        existingCustom.remove();
      }
      if (defaultIcon) {
        defaultIcon.href = "/site-icon";
      }
    }
  }, [storeSettings.business.faviconUrl]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load live store shipping, FX, business profile, and payment availability
  useEffect(() => {
    let cancelled = false;
    fetch("/api/store-config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<PublicStoreSettings> | null) => {
        if (cancelled || !data) return;
        setStoreSettings(normalizePublicSettings(data));
      })
      .catch(() => {
        // Retain fallback settings while offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshStoreSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/store-config", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<PublicStoreSettings>;
      setStoreSettings(normalizePublicSettings(data));
    } catch {
      // Ignore offline errors
    }
  }, []);

  // Auto-detect visitor currency once (Nigeria -> NGN, UK/Territories -> GBP, Others -> USD)
  useEffect(() => {
    let cancelled = false;
    try {
      const manual = window.localStorage.getItem(CURRENCY_MANUAL_KEY);
      if (isValidCurrency(manual)) return;
      const cachedAuto = window.localStorage.getItem(CURRENCY_AUTO_KEY);
      if (isValidCurrency(cachedAuto)) return;
    } catch {
      // Ignore storage errors
    }

    fetch("/api/geo", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            currency?: string;
            detected?: boolean;
          } | null
        ) => {
          if (cancelled) return;
          const resolved: CurrencyCode =
            data?.detected && isValidCurrency(data.currency ?? null)
              ? (data.currency as CurrencyCode)
              : inferCurrencyFromBrowser();
          try {
            window.localStorage.setItem(CURRENCY_AUTO_KEY, resolved);
          } catch {
            // Ignore storage errors
          }
          emitStoreChange();
        }
      )
      .catch(() => {
        if (cancelled) return;
        try {
          window.localStorage.setItem(
            CURRENCY_AUTO_KEY,
            inferCurrencyFromBrowser()
          );
        } catch {
          // Ignore storage errors
        }
        emitStoreChange();
      });

    return () => {
      cancelled = true;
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
        window.localStorage.setItem(CURRENCY_MANUAL_KEY, code);
      } catch {
        // Ignore storage errors
      }
      emitStoreChange();
      showToast(`Currency switched to ${code}`);
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getThemeSnapshot() === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors
    }
    emitStoreChange();
    showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
  }, [showToast]);

  const format = useCallback(
    (amountNGN: number) =>
      formatPrice(amountNGN, currency, {
        ngnPerUSD: storeSettings.ngnPerUSD,
        ngnPerGBP: storeSettings.ngnPerGBP,
      }),
    [currency, storeSettings.ngnPerUSD, storeSettings.ngnPerGBP]
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openQuickAdd = useCallback((product: Product) => {
    setQuickAddProduct(product);
  }, []);
  const closeQuickAdd = useCallback(() => {
    setQuickAddProduct(null);
  }, []);

  const addToCart = useCallback(
    (product: Product, color: string, size: string, quantity = 1) => {
      const id = `${product.slug}::${color}::${size}`;
      const maxQty =
        typeof product.stockCount === "number" && product.stockCount > 0
          ? Math.min(50, product.stockCount)
          : 50;
      const prev = getCartSnapshot();
      const existing = prev.find((item) => item.id === id);
      const next = existing
        ? prev.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(maxQty, item.quantity + quantity) }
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
              quantity: Math.min(maxQty, Math.max(1, quantity)),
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
        item.id === id
          ? { ...item, quantity: Math.min(50, item.quantity + delta) }
          : item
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
          productName
            ? `Removed ${productName} from saved`
            : "Removed from saved"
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
        theme,
        toggleTheme,
        storeSettings,
        refreshStoreSettings,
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
        quickAddProduct,
        openQuickAdd,
        closeQuickAdd,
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
