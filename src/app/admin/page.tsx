"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  RotateCcw,
  Tag,
  AlertTriangle,
  Upload,
  ArrowLeft,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { Coupon, Order, OrderStatus, Product, ReturnRequest } from "@/types/store";

interface AdminData {
  metrics: {
    revenuePaise: number;
    orderCount: number;
    productCount: number;
    lowStockCount: number;
    returnCount: number;
  };
  orders: Order[];
  products: Product[];
  returns: ReturnRequest[];
  coupons: Coupon[];
  lowStock: {
    productName: string;
    sku: string;
    colorName: string;
    size: string;
    stockQty: number;
    lowStockThreshold: number;
  }[];
}

export default function AdminPage() {
  const [tab, setTab] = useState<"dashboard" | "orders" | "products" | "returns" | "coupons">("dashboard");
  const [data, setData] = useState<AdminData | null>(null);
  const [csvNote, setCsvNote] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/overview");
    const json = await res.json();
    setData(json);
  }

  useEffect(() => {
    load();
  }, []);

  async function changeOrderStatus(orderNumber: string, status: OrderStatus) {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "order_status",
        orderNumber,
        status,
        note: `Updated via Admin Console to ${status.replace(/_/g, " ")}.`,
      }),
    });
    load();
  }

  async function changeReturnStatus(id: string, status: string) {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "return_status", id, status }),
    });
    load();
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvNote(`Loaded "${file.name}" — ready for dry-run validation before Supabase import.`);
  }

  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Admin Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-hairline bg-wine px-6 py-4 text-ivory lg:px-10">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-display text-2xl tracking-[0.26em] uppercase">
            NITKI
          </Link>
          <span className="border-l border-ivory/25 pl-4 text-[10px] tracking-[0.2em] text-gold uppercase">
            Admin Console (Preview Mode)
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs tracking-[0.16em] text-ivory/80 uppercase hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-10 lg:grid-cols-12 lg:px-10">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-row gap-2 overflow-x-auto pb-2 lg:flex-col">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "orders", label: `Orders (${data?.metrics.orderCount ?? 0})`, icon: ShoppingCart },
              { id: "products", label: `Products (${data?.metrics.productCount ?? 0})`, icon: Package },
              { id: "returns", label: `Returns (${data?.metrics.returnCount ?? 0})`, icon: RotateCcw },
              { id: "coupons", label: "Coupons", icon: Tag },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id as typeof tab)}
                className={`inline-flex shrink-0 items-center gap-3 border px-4 py-3 text-left text-xs font-medium tracking-[0.14em] uppercase transition-colors ${
                  tab === id
                    ? "border-wine bg-wine text-ivory"
                    : "border-border-hairline bg-ivory hover:bg-ivory-soft"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.6} />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9">
          {!data ? (
            <p className="text-sm text-ink-muted">Loading admin workspace...</p>
          ) : (
            <>
              {tab === "dashboard" && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      { label: "Total Revenue", val: formatINR(data.metrics.revenuePaise) },
                      { label: "Orders", val: String(data.metrics.orderCount) },
                      { label: "Active Kurtis", val: String(data.metrics.productCount) },
                      { label: "Low-Stock SKUs", val: String(data.metrics.lowStockCount) },
                    ].map((kpi) => (
                      <div key={kpi.label} className="border border-border-hairline bg-ivory-soft/55 p-5">
                        <p className="eyebrow text-ink-muted">{kpi.label}</p>
                        <p className="mt-2 tabular-nums font-display text-3xl font-semibold text-wine">
                          {kpi.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Low-Stock Alerts */}
                  <div className="border border-border-hairline bg-ivory p-6">
                    <h2 className="flex items-center gap-2 font-display text-2xl font-medium">
                      <AlertTriangle className="h-5 w-5 text-gold-text" />
                      Low-Stock Alerts (Real Inventory)
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                      Variants at or below their configured reorder threshold.
                    </p>
                    <div className="mt-4 max-h-80 overflow-y-auto pr-4">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-border-hairline text-ink-muted uppercase">
                          <tr>
                            <th className="py-2">Product</th>
                            <th className="py-2">SKU</th>
                            <th className="py-2">Variant</th>
                            <th className="py-2 pr-2 text-right">Stock</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-hairline/60">
                          {data.lowStock.slice(0, 15).map((item) => (
                            <tr key={item.sku}>
                              <td className="py-2.5 font-medium">{item.productName}</td>
                              <td className="py-2.5 text-ink-muted">{item.sku}</td>
                              <td className="py-2.5">{item.colorName} &middot; {item.size}</td>
                              <td className={`py-2.5 pr-2 text-right tabular-nums font-semibold ${item.stockQty === 0 ? "text-error" : "text-gold-text"}`}>
                                {item.stockQty}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === "orders" && (
                <div className="border border-border-hairline bg-ivory p-6">
                  <h2 className="font-display text-3xl font-medium">Orders</h2>
                  {data.orders.length === 0 ? (
                    <p className="mt-4 text-sm text-ink-muted">
                      No orders yet. Place a test order from the storefront to see it appear here immediately.
                    </p>
                  ) : (
                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-border-hairline uppercase text-ink-muted">
                          <tr>
                            <th className="py-2">Order</th>
                            <th className="py-2">Customer</th>
                            <th className="py-2">Total</th>
                            <th className="py-2">Payment</th>
                            <th className="py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-hairline">
                          {data.orders.map((ord) => (
                            <tr key={ord.id}>
                              <td className="py-3 font-semibold">
                                <Link href={`/orders/${ord.orderNumber}/invoice`} className="text-wine underline">
                                  {ord.orderNumber}
                                </Link>
                              </td>
                              <td className="py-3">{ord.shippingAddress.fullName}<br /><span className="text-ink-muted">{ord.guestEmail}</span></td>
                              <td className="py-3 tabular-nums font-medium">{formatINR(ord.totalPaise)}</td>
                              <td className="py-3 uppercase">{ord.paymentMethod} ({ord.paymentStatus})</td>
                              <td className="py-3">
                                <select
                                  value={ord.status}
                                  onChange={(e) => changeOrderStatus(ord.orderNumber, e.target.value as OrderStatus)}
                                  className="border border-border-hairline bg-ivory px-2 py-1 text-xs"
                                >
                                  {["confirmed", "processing", "shipped", "out_for_delivery", "delivered", "cancelled"].map((st) => (
                                    <option key={st} value={st}>{st}</option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {tab === "products" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-border-hairline bg-ivory-soft/50 p-5">
                    <div>
                      <h2 className="font-display text-2xl font-medium">Bulk CSV Upload</h2>
                      <p className="text-xs text-ink-muted">Import products and XS–6XL variants with dry-run validation.</p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 bg-wine px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-ivory uppercase">
                      <Upload className="h-3.5 w-3.5 text-gold" />
                      Select CSV
                      <input type="file" accept=".csv" onChange={handleCsvFile} className="hidden" />
                    </label>
                  </div>
                  {csvNote && <p className="text-xs text-emerald">{csvNote}</p>}

                  <div className="overflow-x-auto border border-border-hairline bg-ivory p-6">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border-hairline uppercase text-ink-muted">
                        <tr>
                          <th className="py-2">Product</th>
                          <th className="py-2">Fabric</th>
                          <th className="py-2">Price</th>
                          <th className="py-2">Variants</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-hairline">
                        {data.products.map((p) => (
                          <tr key={p.id}>
                            <td className="py-3 font-medium">{p.name}</td>
                            <td className="py-3 text-ink-muted">{p.fabric}</td>
                            <td className="py-3 tabular-nums">{formatINR(p.basePricePaise)}</td>
                            <td className="py-3 tabular-nums">{p.variants.length} SKUs</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === "returns" && (
                <div className="border border-border-hairline bg-ivory p-6">
                  <h2 className="font-display text-3xl font-medium">Returns &amp; Exchanges</h2>
                  {data.returns.length === 0 ? (
                    <p className="mt-4 text-sm text-ink-muted">No return or exchange requests yet.</p>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {data.returns.map((r) => (
                        <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 border border-border-hairline p-4 text-xs">
                          <div>
                            <p className="font-semibold uppercase">{r.orderNumber} &middot; {r.type}</p>
                            <p className="text-ink-muted">{r.itemName} ({r.sku}) — {r.reason}</p>
                          </div>
                          <select
                            value={r.status}
                            onChange={(e) => changeReturnStatus(r.id, e.target.value)}
                            className="border border-border-hairline bg-ivory px-2.5 py-1.5"
                          >
                            {["requested", "approved", "rejected", "picked_up", "received", "completed"].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "coupons" && (
                <div className="border border-border-hairline bg-ivory p-6">
                  <h2 className="font-display text-3xl font-medium">Active Coupons</h2>
                  <div className="mt-5 space-y-3">
                    {data.coupons.map((c) => (
                      <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 border border-border-hairline bg-ivory-soft/45 p-4 text-xs">
                        <div>
                          <p className="font-semibold tracking-[0.16em] text-wine uppercase">{c.code}</p>
                          <p className="mt-0.5 text-ink-muted">{c.description}</p>
                        </div>
                        <span className="tabular-nums text-ink-muted">Used: {c.usedCount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
