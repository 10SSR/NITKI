"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FileText, PackageCheck, RotateCcw } from "lucide-react";
import type { Order } from "@/types/store";
import { formatINR } from "@/lib/utils";
import { KURTI_SIZES } from "@/lib/config/store";

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get("orderNumber") || ""
  );
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Return request state
  const [retType, setRetType] = useState<"return" | "exchange">("exchange");
  const [retReason, setRetReason] = useState("");
  const [retSize, setRetSize] = useState("M");
  const [retSent, setRetSent] = useState(false);

  async function lookup(num: string, c: string) {
    if (!num.trim()) return;
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(num)}&contact=${encodeURIComponent(c)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found.");
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const num = searchParams.get("orderNumber");
    if (num) lookup(num, "");
  }, [searchParams]);

  async function submitReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!order || !order.items[0]) return;
    const item = order.items[0];
    const res = await fetch("/api/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: order.orderNumber,
        customerEmail: order.guestEmail,
        itemName: item.productName,
        sku: item.sku,
        type: retType,
        reason: retReason || "Size fit adjustment",
        requestedSize: retType === "exchange" ? retSize : undefined,
      }),
    });
    if (res.ok) setRetSent(true);
  }

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Client Care</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Enter your NITKI order number to view live dispatch progress and download your GST invoice.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(orderNumber, contact);
          }}
          className="mt-8 grid grid-cols-1 gap-3 border border-border-hairline bg-ivory-soft/55 p-5 sm:grid-cols-12"
        >
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order Number (e.g. NTK-2026-12345)"
            className="border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm sm:col-span-5 focus:border-wine focus:outline-none"
          />
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or phone (optional)"
            className="border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm sm:col-span-4 focus:border-wine focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-wine px-6 py-2.5 text-xs font-semibold tracking-[0.2em] text-ivory uppercase sm:col-span-3"
          >
            {loading ? "Checking..." : "Track"}
          </button>
        </form>

        {error && (
          <p className="mt-5 border border-error/30 bg-error/5 px-4 py-3 text-xs text-error">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-10 space-y-8">
            <div className="border border-border-hairline p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-hairline pb-5">
                <div>
                  <p className="eyebrow text-emerald">Status: {order.status}</p>
                  <h2 className="mt-1 font-display text-3xl font-medium">
                    {order.orderNumber}
                  </h2>
                  <p className="mt-1 text-xs text-ink-muted">
                    Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")} &middot; Total{" "}
                    <span className="tabular-nums font-semibold text-ink">
                      {formatINR(order.totalPaise)}
                    </span>
                  </p>
                </div>
                <Link
                  href={`/orders/${encodeURIComponent(order.orderNumber)}/invoice`}
                  className="inline-flex items-center gap-2 border border-ink px-4 py-2.5 text-xs font-medium tracking-[0.16em] uppercase hover:bg-ink hover:text-ivory"
                >
                  <FileText className="h-3.5 w-3.5" />
                  GST Invoice
                </Link>
              </div>

              {/* Timeline */}
              <div className="mt-6 space-y-4">
                {order.events.map((evt) => (
                  <div key={evt.id} className="flex items-start gap-3">
                    <PackageCheck className="mt-0.5 h-4 w-4 text-gold-text" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider">
                        {evt.status.replace(/_/g, " ")}
                      </p>
                      <p className="text-xs text-ink-muted">{evt.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Return / Exchange Request */}
            <div className="border border-border-hairline bg-ivory-soft/45 p-6">
              <h3 className="flex items-center gap-2 font-display text-2xl font-medium">
                <RotateCcw className="h-4 w-4 text-gold-text" />
                Request Return or Exchange
              </h3>
              {retSent ? (
                <p className="mt-3 text-sm text-emerald">
                  Your request has been logged and appears in the Admin Returns queue.
                </p>
              ) : (
                <form onSubmit={submitReturn} className="mt-4 space-y-4">
                  <div className="flex gap-4 text-xs">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={retType === "exchange"}
                        onChange={() => setRetType("exchange")}
                        className="accent-wine"
                      />
                      Size Exchange
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={retType === "return"}
                        onChange={() => setRetType("return")}
                        className="accent-wine"
                      />
                      Return
                    </label>
                  </div>
                  {retType === "exchange" && (
                    <select
                      value={retSize}
                      onChange={(e) => setRetSize(e.target.value)}
                      className="border border-border-hairline bg-ivory px-3 py-2 text-xs"
                    >
                      {KURTI_SIZES.map((s) => (
                        <option key={s} value={s}>
                          Exchange to Size {s}
                        </option>
                      ))}
                    </select>
                  )}
                  <input
                    required
                    value={retReason}
                    onChange={(e) => setRetReason(e.target.value)}
                    placeholder="Reason for return or exchange..."
                    className="w-full border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-ink px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-ivory uppercase"
                  >
                    Submit Request
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="pt-36 text-center text-sm text-ink-muted">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
