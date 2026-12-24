"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Search, X, ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR } from "@/lib/utils";
import type { Product } from "@/types/store";

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    if (isSearchOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        const data = await res.json();
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search NITKI"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-0 z-50 border-b border-border-hairline bg-ivory px-4 pb-8 pt-6 shadow-2xl sm:px-8"
          >
            <div className="mx-auto max-w-4xl">
              <div className="flex items-center gap-4 border-b border-ink pb-3">
                <Search className="h-5 w-5 text-gold-text" strokeWidth={1.6} />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search silk, mulmul, wine, office, anarkali..."
                  className="w-full bg-transparent font-display text-2xl text-ink placeholder:text-ink-muted/60 focus:outline-none sm:text-3xl"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="p-2 hover:opacity-60"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] uppercase">
                <span className="mr-1 text-ink-muted">Suggested:</span>
                {["Chanderi", "Emerald", "Linen", "Festive", "Mulmul", "Wedding"].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="border border-border-hairline px-3 py-1 transition-colors hover:border-wine hover:bg-ivory-soft"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>

              {loading && (
                <p className="mt-6 text-xs tracking-[0.18em] text-ink-muted uppercase">
                  Searching atelier...
                </p>
              )}

              {!loading && query.trim() && results.length === 0 && (
                <p className="mt-6 text-sm text-ink-muted">
                  No kurtis matched &ldquo;{query}&rdquo;. Try another fabric, occasion, or colour.
                </p>
              )}

              {!loading && results.length > 0 && (
                <div className="mt-6">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {results.slice(0, 4).map((p) => {
                      const img = p.media[0]?.url;
                      return (
                        <Link
                          key={p.id}
                          href={`/products/${p.slug}`}
                          onClick={closeSearch}
                          className="group block"
                        >
                          <div className="aspect-[3/4] overflow-hidden bg-ivory-soft">
                            {img && (
                              <img
                                src={img}
                                alt={p.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            )}
                          </div>
                          <p className="mt-2 font-display text-lg leading-snug text-ink">
                            {p.name}
                          </p>
                          <p className="tabular-nums text-xs text-ink-muted">
                            {formatINR(p.basePricePaise)}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                  <Link
                    href={`/shop?q=${encodeURIComponent(query.trim())}`}
                    onClick={closeSearch}
                    className="mt-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-wine uppercase"
                  >
                    View all results for &ldquo;{query}&rdquo;
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
