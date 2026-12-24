"use client";

import React from "react";
import Link from "next/link";
import { Heart, Eye } from "lucide-react";
import type { Product } from "@/types/store";
import { formatINR } from "@/lib/utils";
import { useStore } from "@/components/providers/StoreProvider";

export function ProductCard({ product }: { product: Product }) {
  const { isWishlisted, toggleWishlist, openQuickView } = useStore();
  const wishlisted = isWishlisted(product.id);

  const primaryMedia =
    product.media.find((m) => m.isPrimary) || product.media[0];
  const hoverMedia =
    product.media.find((m) => m.isHover) || product.media[1];

  const uniqueColors = Array.from(
    new Map(
      product.variants.map((v) => [
        v.colorName,
        { name: v.colorName, hex: v.colorHex },
      ])
    ).values()
  );

  const hasDiscount =
    product.compareAtPricePaise &&
    product.compareAtPricePaise > product.basePricePaise;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-ivory-soft">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
          aria-label={product.name}
        >
          {primaryMedia && (
            <img
              src={primaryMedia.url}
              alt={primaryMedia.altText || product.name}
              loading="lazy"
              className={`h-full w-full object-cover transition-all duration-500 ease-out ${
                hoverMedia
                  ? "group-hover:opacity-0 group-hover:scale-[1.03]"
                  : "group-hover:scale-[1.04]"
              }`}
            />
          )}
          {hoverMedia && (
            <img
              src={hoverMedia.url}
              alt={hoverMedia.altText || `${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {/* Subtle editorial badge */}
        {product.isNewArrival && (
          <span className="pointer-events-none absolute left-3 top-3 border border-gold/50 bg-ivory/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-ink uppercase backdrop-blur-sm">
            New
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-ink backdrop-blur-sm transition-colors hover:bg-wine hover:text-ivory"
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.6}
            fill={wishlisted ? "currentColor" : "none"}
          />
        </button>

        {/* Quick View Bar */}
        <button
          type="button"
          onClick={() => openQuickView(product)}
          className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-2 border border-gold/40 bg-ink/90 py-2.5 text-[11px] font-medium tracking-[0.2em] text-ivory uppercase opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        >
          <Eye className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />
          Quick View
        </button>
      </div>

      {/* Meta */}
      <div className="pt-4">
        <p className="text-[10px] font-medium tracking-[0.18em] text-gold-text uppercase">
          {product.fabric} &middot; {product.occasion}
        </p>
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 block font-display text-xl font-medium leading-snug text-ink transition-colors hover:text-wine"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-sm font-semibold text-ink">
              {formatINR(product.basePricePaise)}
            </span>
            {hasDiscount && (
              <span className="tabular-nums text-xs text-ink-muted line-through">
                {formatINR(product.compareAtPricePaise!)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5" aria-label="Available colours">
            {uniqueColors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-3 w-3 rounded-full border border-ink/25"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
