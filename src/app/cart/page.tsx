"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Gift, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { calculatePricing } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";
import { STORE_CONFIG } from "@/lib/config/store";
import type { Coupon } from "@/types/store";

export default function CartPage() {
  const {
    items,
    updateQty,
    removeFromCart,
    couponCode,
    setCouponCode,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
  } = useStore();

  const [couponInput, setCouponInput] = useState(couponCode);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const subtotalOnly = items.reduce((s, i) => s + i.unitPricePaise * i.qty, 0);
  const pricing = calculatePricing({
    items,
    coupon: appliedCoupon,
    giftWrap,
  });

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponMsg(null);
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput, subtotalPaise: subtotalOnly }),
    });
    const data = await res.json();
    if (!res.ok || !data.valid) {
      setAppliedCoupon(null);
      setCouponCode("");
      setCouponMsg(data.message || "Invalid coupon code.");
      return;
    }
    setAppliedCoupon(data.coupon);
    setCouponCode(data.coupon.code);
    setCouponMsg(`Applied ${data.coupon.code} — saving ${formatINR(data.discountPaise)}.`);
  }

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Shopping Bag</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Your Selections
        </h1>

        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center border border-border-hairline bg-ivory-soft/45 px-6 py-20 text-center">
            <ShoppingBag className="mb-4 h-10 w-10 text-gold" strokeWidth={1.2} />
            <p className="font-display text-3xl text-ink">Your bag is empty</p>
            <p className="mt-2 max-w-sm text-sm text-ink-muted">
              Begin exploring our Everyday, Office, Festive, and Wedding edits.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 bg-wine px-7 py-3 text-xs font-semibold tracking-[0.2em] text-ivory uppercase hover:bg-wine-deep"
            >
              Browse Kurtis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Items */}
            <div className="lg:col-span-7">
              {/* Free shipping bar */}
              <div className="mb-8 border border-border-hairline bg-ivory-soft p-4">
                <p className="mb-2 text-xs">
                  {pricing.amountToFreeShippingPaise === 0 ? (
                    <span className="font-medium text-emerald">
                      Complimentary shipping unlocked on this order.
                    </span>
                  ) : (
                    <>
                      Add{" "}
                      <span className="tabular-nums font-semibold">
                        {formatINR(pricing.amountToFreeShippingPaise)}
                      </span>{" "}
                      more to unlock complimentary shipping.
                    </>
                  )}
                </p>
                <div className="h-1.5 w-full bg-border-hairline">
                  <div
                    className="h-full bg-gold transition-all"
                    style={{ width: `${pricing.freeShippingProgressPercent}%` }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-border-hairline border-y border-border-hairline">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-5 py-6">
                    <Link
                      href={`/products/${item.slug}`}
                      className="h-36 w-28 shrink-0 overflow-hidden bg-ivory-soft"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            className="font-display text-2xl font-medium hover:text-wine"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-xs tracking-[0.14em] text-ink-muted uppercase">
                            {item.colorName} &middot; Size {item.size} &middot; {item.sku}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-ink-muted hover:text-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center border border-border-hairline">
                          <button
                            type="button"
                            onClick={() => updateQty(item.variantId, item.qty - 1)}
                            className="px-3 py-1.5 hover:bg-ivory-soft"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="tabular-nums min-w-8 text-center text-xs font-semibold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.variantId, item.qty + 1)}
                            className="px-3 py-1.5 hover:bg-ivory-soft"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="tabular-nums font-display text-2xl font-semibold">
                          {formatINR(item.unitPricePaise * item.qty)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Gift Wrap */}
              <div className="mt-6 border border-border-hairline bg-ivory-soft/50 p-5">
                <label className="flex cursor-pointer items-center justify-between">
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <Gift className="h-4 w-4 text-gold-text" />
                    Add signature couture gift wrap ({formatINR(STORE_CONFIG.commerce.giftWrapPaise)})
                  </span>
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="h-4 w-4 accent-wine"
                  />
                </label>
                {giftWrap && (
                  <textarea
                    rows={2}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Optional handwritten note message..."
                    className="mt-3 w-full border border-border-hairline bg-ivory p-3 text-xs focus:border-wine focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Summary */}
            <aside className="lg:col-span-5">
              <div className="border border-border-hairline bg-ivory-soft/55 p-6 sm:p-8">
                <h2 className="font-display text-3xl font-medium">
                  Order Summary
                </h2>

                <form onSubmit={applyCoupon} className="mt-5 flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gold-text" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Try WELCOME10 or NITKI500"
                      className="w-full border border-border-hairline bg-ivory py-2.5 pl-9 pr-3 text-xs uppercase focus:border-wine focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="border border-ink px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase hover:bg-ink hover:text-ivory"
                  >
                    Apply
                  </button>
                </form>
                {couponMsg && (
                  <p className="mt-2 text-xs text-ink-muted">{couponMsg}</p>
                )}

                <dl className="mt-6 space-y-3 border-t border-border-hairline pt-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Subtotal</dt>
                    <dd className="tabular-nums font-medium">{formatINR(pricing.subtotalPaise)}</dd>
                  </div>
                  {pricing.discountPaise > 0 && (
                    <div className="flex justify-between text-emerald">
                      <dt>Coupon Discount</dt>
                      <dd className="tabular-nums font-medium">-{formatINR(pricing.discountPaise)}</dd>
                    </div>
                  )}
                  {pricing.giftWrapPaise > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-ink-muted">Gift Wrap</dt>
                      <dd className="tabular-nums">{formatINR(pricing.giftWrapPaise)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-ink-muted">Shipping</dt>
                    <dd className="tabular-nums">
                      {pricing.shippingPaise === 0 ? "Complimentary" : formatINR(pricing.shippingPaise)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-xs text-ink-muted">
                    <dt>Included GST</dt>
                    <dd className="tabular-nums">{formatINR(pricing.totalGstPaise)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-border-hairline pt-4">
                    <dt className="font-display text-2xl font-medium">Total</dt>
                    <dd className="tabular-nums font-display text-3xl font-semibold text-wine">
                      {formatINR(pricing.totalPaise)}
                    </dd>
                  </div>
                </dl>

                <Link
                  href="/checkout"
                  className="mt-7 flex w-full items-center justify-center gap-2 bg-wine px-6 py-4 text-xs font-semibold tracking-[0.22em] text-ivory uppercase hover:bg-wine-deep"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
