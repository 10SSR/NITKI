"use client";

import React, { useMemo, useState } from "react";
import { SlidersHorizontal, X, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/types/store";
import { KURTI_SIZES, type KurtiSize } from "@/lib/config/store";
import { ProductCard } from "@/components/shop/ProductCard";

interface FacetOptions {
  colors: { name: string; hex: string }[];
  fabrics: string[];
  lengths: string[];
  sleeves: string[];
  necklines: string[];
  fits: string[];
  occasions: string[];
}

export function CatalogueView({
  products,
  facets,
  initialQuery = "",
  title,
  subtitle,
  eyebrow,
}: {
  products: Product[];
  facets: FacetOptions;
  initialQuery?: string;
  title: string;
  subtitle: string;
  eyebrow: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<"featured" | "newest" | "price_asc" | "price_desc">("featured");
  const [sizes, setSizes] = useState<KurtiSize[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [fabrics, setFabrics] = useState<string[]>([]);
  const [lengths, setLengths] = useState<string[]>([]);
  const [sleeves, setSleeves] = useState<string[]>([]);
  const [necklines, setNecklines] = useState<string[]>([]);
  const [fits, setFits] = useState<string[]>([]);
  const [occasions, setOccasions] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(8000);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggle = <T,>(arr: T[], val: T, setter: (v: T[]) => void) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const resetAll = () => {
    setQuery("");
    setSizes([]);
    setColors([]);
    setFabrics([]);
    setLengths([]);
    setSleeves([]);
    setNecklines([]);
    setFits([]);
    setOccasions([]);
    setMaxPrice(8000);
  };

  const filtered = useMemo(() => {
    let list = [...products];
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.occasion.toLowerCase().includes(q)
      );
    }
    if (sizes.length > 0) {
      list = list.filter((p) =>
        p.variants.some((v) => v.stockQty > 0 && sizes.includes(v.size))
      );
    }
    if (colors.length > 0) {
      list = list.filter((p) =>
        p.variants.some((v) => colors.includes(v.colorName))
      );
    }
    if (fabrics.length > 0) list = list.filter((p) => fabrics.includes(p.fabric));
    if (lengths.length > 0) list = list.filter((p) => lengths.includes(p.lengthType));
    if (sleeves.length > 0) list = list.filter((p) => sleeves.includes(p.sleeveType));
    if (necklines.length > 0) list = list.filter((p) => necklines.includes(p.neckline));
    if (fits.length > 0) list = list.filter((p) => fits.includes(p.fit));
    if (occasions.length > 0) list = list.filter((p) => occasions.includes(p.occasion));
    list = list.filter((p) => p.basePricePaise <= maxPrice * 100);

    switch (sort) {
      case "newest":
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "price_asc":
        list.sort((a, b) => a.basePricePaise - b.basePricePaise);
        break;
      case "price_desc":
        list.sort((a, b) => b.basePricePaise - a.basePricePaise);
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return list;
  }, [products, query, sizes, colors, fabrics, lengths, sleeves, necklines, fits, occasions, maxPrice, sort]);

  const activeFilterCount =
    sizes.length +
    colors.length +
    fabrics.length +
    lengths.length +
    sleeves.length +
    necklines.length +
    fits.length +
    occasions.length +
    (maxPrice < 8000 ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-7 text-sm">
      {/* Search inside results */}
      <div>
        <p className="eyebrow mb-2.5 text-ink">Search</p>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Fabric, silhouette, colour..."
          className="w-full border border-border-hairline bg-ivory px-3 py-2 text-xs focus:border-wine focus:outline-none"
        />
      </div>

      {/* Price */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="eyebrow text-ink">Max Price</p>
          <span className="tabular-nums text-xs font-semibold text-wine">
            ₹{maxPrice.toLocaleString("en-IN")}
          </span>
        </div>
        <input
          type="range"
          min={1500}
          max={8000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-wine"
        />
      </div>

      {/* Sizes XS–6XL */}
      <div>
        <p className="eyebrow mb-2.5 text-ink">Size (XS–6XL)</p>
        <div className="grid grid-cols-5 gap-1.5">
          {KURTI_SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => toggle(sizes, sz, setSizes)}
              className={`border py-1.5 text-[11px] font-medium transition-colors ${
                sizes.includes(sz)
                  ? "border-wine bg-wine text-ivory"
                  : "border-border-hairline bg-ivory hover:border-ink"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Colours */}
      <div>
        <p className="eyebrow mb-2.5 text-ink">Colour</p>
        <div className="flex flex-wrap gap-2">
          {facets.colors.map((c) => {
            const active = colors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggle(colors, c.name, setColors)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] ${
                  active
                    ? "border-wine bg-ivory-soft font-semibold"
                    : "border-border-hairline bg-ivory"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-ink/20"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Chip Facets */}
      {[
        { label: "Fabric", options: facets.fabrics, state: fabrics, setter: setFabrics },
        { label: "Length", options: facets.lengths, state: lengths, setter: setLengths },
        { label: "Sleeve", options: facets.sleeves, state: sleeves, setter: setSleeves },
        { label: "Neckline", options: facets.necklines, state: necklines, setter: setNecklines },
        { label: "Fit", options: facets.fits, state: fits, setter: setFits },
        { label: "Occasion", options: facets.occasions, state: occasions, setter: setOccasions },
      ].map((group) => (
        <div key={group.label}>
          <p className="eyebrow mb-2.5 text-ink">{group.label}</p>
          <div className="space-y-1.5">
            {group.options.map((opt) => (
              <label key={opt} className="flex cursor-pointer items-center gap-2.5 text-xs text-ink-muted hover:text-ink">
                <input
                  type="checkbox"
                  checked={group.state.includes(opt)}
                  onChange={() => toggle(group.state, opt, group.setter)}
                  className="h-3.5 w-3.5 accent-wine"
                />
                {opt}
              </label>
            ))}
          </div>
        </div>
      ))}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.16em] text-wine uppercase"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      {/* Editorial Header */}
      <div className="border-b border-border-hairline bg-ivory-soft/50 pb-12 pt-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="eyebrow text-gold-text">{eyebrow}</p>
          <h1 className="mt-2 font-display text-4xl font-normal text-ink sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="border-b border-border-hairline bg-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 border border-ink/25 px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>
            <p className="tabular-nums text-xs tracking-[0.12em] text-ink-muted uppercase">
              {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="sort-select" className="hidden text-ink-muted uppercase tracking-wider sm:inline">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="border border-border-hairline bg-ivory px-3 py-2 text-xs focus:border-wine focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Layout Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 pt-10 lg:grid-cols-12 lg:px-10">
        <aside className="hidden lg:col-span-3 lg:block">{FilterPanel}</aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-border-hairline bg-ivory-soft/40 px-6 py-20 text-center">
              <p className="font-display text-3xl text-ink">
                No pieces match these filters
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Adjust your size, fabric, or price selection to explore more silhouettes.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-6 bg-wine px-7 py-3 text-xs font-semibold tracking-[0.2em] text-ivory uppercase hover:bg-wine-deep"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[88vw] max-w-sm flex-col bg-ivory shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border-hairline px-6 py-5">
                <span className="font-display text-2xl">Filter Kurtis</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {FilterPanel}
              </div>
              <div className="border-t border-border-hairline p-4">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-full bg-wine py-3.5 text-xs font-semibold tracking-[0.2em] text-ivory uppercase"
                >
                  Show {filtered.length} Results
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
