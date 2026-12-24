"use client";

import React from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { INITIAL_PRODUCTS } from "@/lib/data/mock-catalogue";
import { ProductCard } from "@/components/shop/ProductCard";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const saved = INITIAL_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Curated Edit</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Your Wishlist
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Saved silhouettes ready whenever you are.
        </p>

        {saved.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center border border-border-hairline bg-ivory-soft/45 px-6 py-20 text-center">
            <Heart className="mb-4 h-9 w-9 text-gold" strokeWidth={1.2} />
            <p className="font-display text-3xl text-ink">
              Nothing saved yet
            </p>
            <p className="mt-2 max-w-sm text-sm text-ink-muted">
              Tap the heart icon on any kurti to keep it here for later comparison.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 bg-wine px-7 py-3 text-xs font-semibold tracking-[0.2em] text-ivory uppercase hover:bg-wine-deep"
            >
              Explore Kurtis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
