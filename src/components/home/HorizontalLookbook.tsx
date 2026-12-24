"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Product } from "@/types/store";
import { formatINR } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial Horizontal Lookbook:
 * - On desktop (>=1024px): smooth horizontal parallax glide tied to scroll.
 * - On mobile/tablet: crisp native horizontal snap-scroll reel.
 */
export function HorizontalLookbook({ products }: { products: Product[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const distance = Math.max(0, track.scrollWidth - section.clientWidth + 80);
      if (distance <= 0) return;

      gsap.to(track, {
        x: -distance,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, [products]);

  return (
    <section
      ref={sectionRef}
      className="jaali-subtle relative overflow-hidden bg-emerald py-20 text-ivory lg:flex lg:min-h-[92vh] lg:flex-col lg:justify-center lg:py-16"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-gold">Chapter III &middot; Lookbook</p>
            <h2 className="mt-2 font-display text-4xl font-normal leading-tight sm:text-5xl">
              Silhouettes in Motion
            </h2>
          </div>
          <Link
            href="/shop"
            className="editorial-link text-xs font-medium tracking-[0.2em] text-ivory uppercase"
          >
            View All Pieces
            <ArrowRight className="h-3.5 w-3.5 text-gold" />
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar relative z-10 mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 lg:overflow-visible lg:px-10"
      >
        {products.map((product, index) => {
          const img =
            product.media.find((m) => m.isPrimary)?.url || product.media[0]?.url;
          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className={`group shrink-0 snap-start ${
                index % 2 === 1 ? "lg:mt-10" : ""
              } w-[76vw] sm:w-[46vw] lg:w-[27vw] xl:w-[23vw]`}
            >
              <div className="relative aspect-[3/4] overflow-hidden border border-gold/25 bg-emerald-deep">
                {img && (
                  <img
                    src={img}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                )}
                <span className="absolute left-3 top-3 text-[10px] tracking-[0.22em] text-gold uppercase">
                  Look {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl font-normal text-ivory group-hover:text-gold">
                  {product.name}
                </h3>
                <span className="tabular-nums text-xs text-ivory/80">
                  {formatINR(product.basePricePaise)}
                </span>
              </div>
              <p className="mt-1 text-[11px] tracking-[0.16em] text-gold/90 uppercase">
                {product.fabric} &middot; {product.lengthType}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
