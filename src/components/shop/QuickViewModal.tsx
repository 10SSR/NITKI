"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X, ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { KURTI_SIZES, type KurtiSize } from "@/lib/config/store";
import { formatINR } from "@/lib/utils";

export function QuickViewModal() {
  const { quickViewProduct: product, closeQuickView, addToCart } = useStore();
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<KurtiSize>("M");

  useEffect(() => {
    if (product) {
      const firstColor = product.variants[0]?.colorName || "";
      setSelectedColor(firstColor);
      const firstAvailable = product.variants.find(
        (v) => v.colorName === firstColor && v.stockQty > 0
      );
      setSelectedSize(firstAvailable?.size || "M");
    }
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    if (product) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, closeQuickView]);

  if (!product) return null;

  const colors = Array.from(
    new Map(
      product.variants.map((v) => [
        v.colorName,
        { name: v.colorName, hex: v.colorHex },
      ])
    ).values()
  );

  const activeVariant = product.variants.find(
    (v) => v.colorName === selectedColor && v.size === selectedSize
  );
  const primaryImage =
    product.media.find((m) => m.isPrimary)?.url || product.media[0]?.url || "";

  function handleAdd() {
    if (!product || !activeVariant || activeVariant.stockQty <= 0) return;
    addToCart({
      variantId: activeVariant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      colorName: activeVariant.colorName,
      colorHex: activeVariant.colorHex,
      size: activeVariant.size,
      sku: activeVariant.sku,
      unitPricePaise: activeVariant.priceOverridePaise ?? product.basePricePaise,
      gstRatePercent: product.gstRatePercent,
      hsnCode: product.hsnCode,
      imageUrl: primaryImage,
      qty: 1,
      maxStock: activeVariant.stockQty,
    });
    closeQuickView();
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeQuickView}
          className="fixed inset-0 bg-ink/65 backdrop-blur-sm"
        />
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto border border-gold/40 bg-ivory text-ink shadow-2xl sm:grid-cols-2"
        >
          <button
            type="button"
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center bg-ivory/90 text-ink hover:bg-wine hover:text-ivory"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="aspect-[3/4] bg-ivory-soft">
            {primaryImage && (
              <img
                src={primaryImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <p className="eyebrow text-gold-text">
                {product.fabric} &middot; {product.fit}
              </p>
              <h3 className="mt-2 font-display text-3xl font-medium leading-tight">
                {product.name}
              </h3>
              <p className="mt-2 tabular-nums text-lg font-semibold">
                {formatINR(product.basePricePaise)}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {product.subtitle}
              </p>

              {/* Colour */}
              <div className="mt-6">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase">
                  Colour: <span className="font-normal text-ink-muted">{selectedColor}</span>
                </p>
                <div className="mt-2.5 flex gap-2.5">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      aria-label={c.name}
                      className={`h-7 w-7 rounded-full border-2 p-0.5 ${
                        selectedColor === c.name
                          ? "border-gold"
                          : "border-border-hairline"
                      }`}
                    >
                      <span
                        className="block h-full w-full rounded-full"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div className="mt-6">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase">
                  Size: <span className="font-normal text-ink-muted">{selectedSize}</span>
                </p>
                <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                  {KURTI_SIZES.map((sz) => {
                    const v = product.variants.find(
                      (item) => item.colorName === selectedColor && item.size === sz
                    );
                    const out = !v || v.stockQty <= 0;
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={out}
                        onClick={() => setSelectedSize(sz)}
                        className={`border py-2 text-xs font-medium transition-colors ${
                          active
                            ? "border-wine bg-wine text-ivory"
                            : out
                            ? "cursor-not-allowed border-border-hairline/60 text-ink-muted/40 line-through"
                            : "border-border-hairline hover:border-ink"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                disabled={!activeVariant || activeVariant.stockQty <= 0}
                onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 bg-wine px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-wine-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4 text-gold" strokeWidth={1.6} />
                {activeVariant && activeVariant.stockQty > 0
                  ? "Add to Bag"
                  : "Out of Stock"}
              </button>
              <Link
                href={`/products/${product.slug}`}
                onClick={closeQuickView}
                className="flex w-full items-center justify-center gap-2 border border-ink/25 py-3 text-xs font-medium tracking-[0.18em] text-ink uppercase hover:bg-ivory-soft"
              >
                View Full Details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
