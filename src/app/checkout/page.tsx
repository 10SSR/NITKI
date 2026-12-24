"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { calculatePricing } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";
import { INDIAN_STATES, STORE_CONFIG } from "@/lib/config/store";
import type { PaymentMethod } from "@/types/store";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, couponCode, giftWrap, giftMessage, clearCart } = useStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState<string>(STORE_CONFIG.sellerState);
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalPaise: number;
  } | null>(null);

  const pricing = calculatePricing({
    items,
    giftWrap,
    paymentMethod,
    billingState: state,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: { fullName, email, phone, line1, line2, city, state, pincode },
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            qty: i.qty,
          })),
          couponCode: couponCode || undefined,
          giftWrap,
          giftMessage: giftMessage || undefined,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed.");

      clearCart();
      setConfirmedOrder({
        orderNumber: data.orderNumber,
        totalPaise: data.totalPaise ?? pricing.totalPaise,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-36 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald" strokeWidth={1.4} />
        <p className="eyebrow mt-4 text-emerald">Order Confirmed</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">
          Thank you for choosing NITKI
        </h1>
        <p className="mt-3 text-sm text-ink-muted">
          Order Number:{" "}
          <span className="font-semibold text-ink">{confirmedOrder.orderNumber}</span>
          {" · "}Total:{" "}
          <span className="tabular-nums font-semibold text-ink">
            {formatINR(confirmedOrder.totalPaise)}
          </span>
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={`/track-order?orderNumber=${encodeURIComponent(confirmedOrder.orderNumber)}`}
            className="inline-flex items-center gap-2 bg-wine px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-ivory uppercase"
          >
            Track Order
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/orders/${encodeURIComponent(confirmedOrder.orderNumber)}/invoice`}
            className="inline-flex items-center gap-2 border border-ink px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase"
          >
            View GST Invoice
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-36 text-center">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="mt-6 bg-wine px-7 py-3 text-xs font-semibold tracking-[0.2em] text-ivory uppercase"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Guest &amp; Member Checkout</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Complete Your Order
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12"
        >
          <div className="space-y-8 lg:col-span-7">
            {/* Contact */}
            <section className="border border-border-hairline p-6">
              <h2 className="font-display text-2xl font-medium">
                1. Contact Details
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    Full Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    Mobile Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Address */}
            <section className="border border-border-hairline p-6">
              <h2 className="font-display text-2xl font-medium">
                2. Shipping Address
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    Address Line 1
                  </label>
                  <input
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="House / Flat, Street"
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    Landmark / Apartment (Optional)
                  </label>
                  <input
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    City
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    State
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold tracking-[0.14em] uppercase">
                    Pincode
                  </label>
                  <input
                    required
                    maxLength={6}
                    pattern="[1-9][0-9]{5}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="400001"
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="border border-border-hairline p-6">
              <h2 className="font-display text-2xl font-medium">
                3. Payment Method
              </h2>
              <div className="mt-5 space-y-3">
                <label className="flex cursor-pointer items-start gap-3 border border-border-hairline bg-ivory-soft/50 p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="mt-1 accent-wine"
                  />
                  <div>
                    <p className="text-sm font-semibold">
                      UPI, Cards, Net Banking &amp; Wallets (Razorpay Test Mode)
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Uses preview test confirmation until live Razorpay test keys are pasted into .env.local.
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 border border-border-hairline bg-ivory-soft/50 p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-wine"
                  />
                  <div>
                    <p className="text-sm font-semibold">Cash on Delivery (COD)</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Pay in cash or UPI upon delivery. Orders up to {formatINR(STORE_CONFIG.commerce.codMaxOrderPaise)}.
                    </p>
                  </div>
                </label>
              </div>
            </section>

            {error && (
              <div className="border border-error/40 bg-error/5 px-4 py-3 text-xs text-error">
                {error}
              </div>
            )}
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-5">
            <div className="border border-border-hairline bg-ivory-soft/55 p-6 sm:p-8 lg:sticky lg:top-28">
              <h2 className="font-display text-3xl font-medium">Order Summary</h2>
              <ul className="mt-5 space-y-3 border-b border-border-hairline pb-5 text-xs">
                {items.map((item) => (
                  <li key={item.variantId} className="flex justify-between gap-3">
                    <span>
                      {item.name} ({item.size}) &times; {item.qty}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatINR(item.unitPricePaise * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatINR(pricing.subtotalPaise)}</dd>
                </div>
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
                  <dt>
                    {pricing.isIntraState
                      ? `CGST + SGST (${STORE_CONFIG.sellerState})`
                      : `IGST (${state})`}
                  </dt>
                  <dd className="tabular-nums">{formatINR(pricing.totalGstPaise)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-border-hairline pt-4">
                  <dt className="font-display text-2xl font-medium">Total</dt>
                  <dd className="tabular-nums font-display text-3xl font-semibold text-wine">
                    {formatINR(pricing.totalPaise)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 flex w-full items-center justify-center gap-2 bg-wine px-6 py-4 text-xs font-semibold tracking-[0.22em] text-ivory uppercase hover:bg-wine-deep disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5 text-gold" />
                {submitting ? "Placing Order..." : "Place Order"}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
                Server-side price &amp; tax verification enabled
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
