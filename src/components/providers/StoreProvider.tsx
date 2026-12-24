"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartItem, Product } from "@/types/store";

interface StoreContextValue {
  items: CartItem[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  couponCode: string;
  giftWrap: boolean;
  giftMessage: string;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  hydrated: boolean;
  cartCount: number;
  addToCart: (item: CartItem) => void;
  updateQty: (variantId: string, qty: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordViewed: (productId: string) => void;
  setCouponCode: (code: string) => void;
  setGiftWrap: (val: boolean) => void;
  setGiftMessage: (val: string) => void;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const STORAGE_KEY = "nitki_store_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (Array.isArray(parsed.wishlistIds)) setWishlistIds(parsed.wishlistIds);
        if (Array.isArray(parsed.recentlyViewedIds)) setRecentlyViewedIds(parsed.recentlyViewedIds);
        if (typeof parsed.couponCode === "string") setCouponCode(parsed.couponCode);
        if (typeof parsed.giftWrap === "boolean") setGiftWrap(parsed.giftWrap);
        if (typeof parsed.giftMessage === "string") setGiftMessage(parsed.giftMessage);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          items,
          wishlistIds,
          recentlyViewedIds,
          couponCode,
          giftWrap,
          giftMessage,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [items, wishlistIds, recentlyViewedIds, couponCode, giftWrap, giftMessage, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const addToCart = useCallback(
    (incoming: CartItem) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === incoming.variantId);
        if (existing) {
          const nextQty = Math.min(incoming.maxStock, existing.qty + incoming.qty);
          return prev.map((i) =>
            i.variantId === incoming.variantId ? { ...i, qty: nextQty } : i
          );
        }
        return [...prev, incoming];
      });
      setIsCartOpen(true);
      showToast(`Added ${incoming.name} (${incoming.size}) to bag`);
    },
    [showToast]
  );

  const updateQty = useCallback((variantId: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.variantId !== variantId);
      return prev.map((i) =>
        i.variantId === variantId
          ? { ...i, qty: Math.min(i.maxStock, Math.max(1, qty)) }
          : i
      );
    });
  }, []);

  const removeFromCart = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode("");
    setGiftWrap(false);
    setGiftMessage("");
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const recordViewed = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)];
      return next.slice(0, 8);
    });
  }, []);

  const cartCount = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        items,
        wishlistIds,
        recentlyViewedIds,
        couponCode,
        giftWrap,
        giftMessage,
        isCartOpen,
        isSearchOpen,
        quickViewProduct,
        hydrated,
        cartCount,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        recordViewed,
        setCouponCode,
        setGiftWrap,
        setGiftMessage,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        openQuickView: (p) => setQuickViewProduct(p),
        closeQuickView: () => setQuickViewProduct(null),
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[90] -translate-x-1/2 border border-gold/50 bg-ink px-5 py-2.5 text-xs tracking-widest text-ivory uppercase shadow-xl md:bottom-8"
        >
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
