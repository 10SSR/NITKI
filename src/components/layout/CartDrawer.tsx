"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X, Plus, Minus, Trash2, Gift, ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { calculatePricing } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";
import { STORE_CONFIG } from "@/lib/config/store";

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQty,
    removeFromCart,
    giftWrap,
    setGiftWrap,
  } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (isCartOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCartOpen, closeCart]);

  const pricing = calculatePricing({ items, giftWrap });

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-ink/55 backdrop-blur-[2px]"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border-hairline bg-ivory text-ink shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-hairline px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-medium tracking-wide">
                  Your Bag
                </h2>
                <p className="text-[11px] tracking-[0.16em] text-ink-muted uppercase">
                  {items.reduce((s, i) => s + i.qty, 0)} piece(s)
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="p-2 transition-opacity hover:opacity-60"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Free-Shipping Progress Bar */}
            {items.length > 0 && (
              <div className="border-b border-border-hairline bg-ivory-soft px-6 py-3.5">
                <p className="mb-2 text-xs text-ink">
                  {pricing.amountToFreeShippingPaise === 0 ? (
                    <span className="font-medium text-emerald">
                      Complimentary shipping unlocked.
                    </span>
                  ) : (
                    <>
                      Add{" "}
                      <span className="tabular-nums font-semibold">
                        {formatINR(pricing.amountToFreeShippingPaise)}
                      </span>{" "}
                      more for complimentary shipping.
                    </>
                  )}
                </p>
                <div className="h-1 w-full overflow-hidden bg-border-hairline">
                  <div
                    className="h-full bg-gold transition-all duration-300"
                    style={{ width: `${pricing.freeShippingProgressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag
                    className="mb-4 h-10 w-10 text-gold"
                    strokeWidth={1.2}
                  />
                  <p className="font-display text-2xl text-ink">
                    Your bag is waiting
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-ink-muted">
                    Explore tailored cotton mulmul, pure linen, and heirloom silk kurtis crafted from XS to 6XL.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center gap-2 bg-wine px-7 py-3 text-xs font-medium tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-wine-deep"
                  >
                    Browse Kurtis
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li
                      key={item.variantId}
                      className="flex gap-4 border-b border-border-hairline/70 pb-5"
                    >
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="h-28 w-20 shrink-0 overflow-hidden bg-ivory-soft"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeCart}
                              className="font-display text-lg leading-snug text-ink hover:text-wine"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.variantId)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-ink-muted hover:text-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-1 text-[11px] tracking-[0.14em] text-ink-muted uppercase">
                            {item.colorName} &middot; Size {item.size}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-border-hairline">
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantId, item.qty - 1)}
                              aria-label="Decrease quantity"
                              className="px-2.5 py-1.5 hover:bg-ivory-soft"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="tabular-nums min-w-7 text-center text-xs font-medium">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantId, item.qty + 1)}
                              aria-label="Increase quantity"
                              className="px-2.5 py-1.5 hover:bg-ivory-soft"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="tabular-nums text-sm font-semibold text-ink">
                            {formatINR(item.unitPricePaise * item.qty)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border-hairline bg-ivory px-6 py-5">
                <label className="mb-4 flex cursor-pointer items-center justify-between border border-border-hairline bg-ivory-soft/60 px-4 py-2.5 text-xs">
                  <span className="flex items-center gap-2 font-medium">
                    <Gift className="h-4 w-4 text-gold-text" strokeWidth={1.5} />
                    Signature couture gift wrap
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span className="tabular-nums text-ink-muted">
                      {formatINR(STORE_CONFIG.commerce.giftWrapPaise)}
                    </span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => setGiftWrap(e.target.checked)}
                      className="h-4 w-4 accent-wine"
                    />
                  </span>
                </label>

                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-ink-muted">Estimated total</span>
                  <span className="tabular-nums font-display text-2xl font-semibold text-ink">
                    {formatINR(pricing.totalPaise)}
                  </span>
                </div>
                <p className="mb-4 text-[11px] text-ink-muted">
                  Inclusive of GST. Coupons &amp; shipping finalized at checkout.
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="flex items-center justify-center gap-2 bg-wine px-6 py-3.5 text-xs font-semibold tracking-[0.22em] text-ivory uppercase transition-colors hover:bg-wine-deep"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="flex items-center justify-center border border-ink/25 px-6 py-3 text-xs font-medium tracking-[0.2em] text-ink uppercase transition-colors hover:bg-ivory-soft"
                  >
                    View Full Bag
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
