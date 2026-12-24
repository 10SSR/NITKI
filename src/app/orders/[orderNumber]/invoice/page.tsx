"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { STORE_CONFIG } from "@/lib/config/store";
import { formatINR } from "@/lib/utils";
import type { Order } from "@/types/store";

export default function InvoicePage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) setOrder(d.order);
        else setError(d.error || "Invoice not found.");
      })
      .catch(() => setError("Unable to load invoice."));
  }, [orderNumber]);

  if (error) {
    return <div className="mx-auto max-w-2xl px-6 pb-20 pt-36 text-center text-sm text-error">{error}</div>;
  }
  if (!order) {
    return <div className="mx-auto max-w-2xl px-6 pb-20 pt-36 text-center text-sm text-ink-muted">Loading GST Invoice...</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-6 pb-24 pt-28 sm:pt-32">
      <div className="no-print mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-wine px-5 py-2.5 text-xs font-semibold tracking-[0.18em] text-ivory uppercase"
        >
          <Printer className="h-4 w-4 text-gold" />
          Print / Save PDF
        </button>
      </div>

      <div className="border border-ink/20 bg-white p-8 text-ink sm:p-12">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-ink/20 pb-6">
          <div>
            <p className="font-display text-4xl tracking-[0.25em] uppercase">
              {STORE_CONFIG.brandName}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{STORE_CONFIG.legalName}</p>
            <p className="text-xs text-ink-muted">GSTIN: {STORE_CONFIG.gstin}</p>
            <p className="text-xs text-ink-muted">State: {STORE_CONFIG.sellerState} ({STORE_CONFIG.sellerStateCode})</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase">
              Tax Invoice
            </p>
            <p className="mt-1 text-sm font-semibold">{order.orderNumber}</p>
            <p className="text-xs text-ink-muted">
              Date: {new Date(order.createdAt).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-b border-ink/20 py-6 text-xs sm:grid-cols-2">
          <div>
            <p className="mb-1 font-semibold uppercase tracking-wider">Billed &amp; Shipped To</p>
            <p className="font-medium">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.line1}</p>
            {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} &ndash; {order.shippingAddress.pincode}
            </p>
            <p className="mt-1 text-ink-muted">{order.guestEmail} &middot; {order.guestPhone}</p>
          </div>
          <div className="sm:text-right">
            <p className="mb-1 font-semibold uppercase tracking-wider">Payment</p>
            <p className="uppercase">{order.paymentMethod} ({order.paymentStatus})</p>
            {order.razorpayPaymentId && (
              <p className="text-ink-muted">Ref: {order.razorpayPaymentId}</p>
            )}
          </div>
        </div>

        <table className="mt-6 w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-ink/30 uppercase tracking-wider text-ink-muted">
              <th className="py-2.5">Item</th>
              <th className="py-2.5">HSN</th>
              <th className="py-2.5 text-center">Qty</th>
              <th className="py-2.5 text-right">Rate</th>
              <th className="py-2.5 text-right">GST</th>
              <th className="py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3">
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-ink-muted">{item.colorName} / Size {item.size} / {item.sku}</p>
                </td>
                <td className="py-3 tabular-nums">{item.hsnCode}</td>
                <td className="py-3 text-center tabular-nums">{item.qty}</td>
                <td className="py-3 text-right tabular-nums">{formatINR(item.unitPricePaise)}</td>
                <td className="py-3 text-right tabular-nums">{item.gstRatePercent}%</td>
                <td className="py-3 text-right tabular-nums font-medium">{formatINR(item.lineTotalPaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-6 max-w-xs space-y-2 border-t border-ink/20 pt-4 text-xs">
          <div className="flex justify-between"><span>Taxable Value</span><span className="tabular-nums">{formatINR(order.taxablePaise)}</span></div>
          {order.cgstPaise > 0 && (
            <>
              <div className="flex justify-between"><span>CGST</span><span className="tabular-nums">{formatINR(order.cgstPaise)}</span></div>
              <div className="flex justify-between"><span>SGST</span><span className="tabular-nums">{formatINR(order.sgstPaise)}</span></div>
            </>
          )}
          {order.igstPaise > 0 && (
            <div className="flex justify-between"><span>IGST</span><span className="tabular-nums">{formatINR(order.igstPaise)}</span></div>
          )}
          {order.shippingPaise > 0 && (
            <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">{formatINR(order.shippingPaise)}</span></div>
          )}
          {order.giftWrapPaise > 0 && (
            <div className="flex justify-between"><span>Gift Wrap</span><span className="tabular-nums">{formatINR(order.giftWrapPaise)}</span></div>
          )}
          <div className="flex justify-between border-t border-ink/30 pt-2 text-sm font-semibold">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatINR(order.totalPaise)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
