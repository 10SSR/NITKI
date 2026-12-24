import React from "react";
import Link from "next/link";
import { ArrowRight, Ruler, ShieldCheck, Sparkles, Truck } from "lucide-react";
import {
  getAllProducts,
  getCollections,
} from "@/lib/data/repository";
import { STORE_CONFIG } from "@/lib/config/store";
import { StitchWordmark } from "@/components/motion/StitchWordmark";
import { FabricReveal } from "@/components/motion/FabricReveal";
import { HorizontalLookbook } from "@/components/home/HorizontalLookbook";
import { ProductCard } from "@/components/shop/ProductCard";

export default function HomePage() {
  const collections = getCollections();
  const allProducts = getAllProducts();
  const newArrivals = allProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const lookbookProducts = allProducts.slice(0, 6);

  return (
    <div className="overflow-x-clip">
      {/* HERO: Full-screen Deep Wine Couture Editorial */}
      <section className="jaali-subtle relative flex min-h-[96vh] items-end overflow-hidden bg-wine pb-16 pt-28 text-ivory lg:items-center lg:pb-0">
        {/* Background subtle atmospheric radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_38%,rgba(184,147,74,0.18),transparent_52%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6 text-gold">
              Autumn &ndash; Winter Couture Edit &middot; XS to 6XL
            </p>

            {/* Signature Stitch-by-Stitch Wordmark */}
            <StitchWordmark className="mb-6" />

            <h1 className="font-display text-4xl font-normal italic leading-[1.08] text-ivory sm:text-5xl lg:text-6xl">
              Stitched in quiet grandeur.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
              Indian silhouettes tailored for modern ease — Chanderi silk cotton,
              unbleached mulmul, pure linen, and heirloom Banarasi weaves.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 border border-gold bg-gold px-7 py-3.5 text-xs font-semibold tracking-[0.22em] text-ink uppercase transition-colors hover:bg-gold-bright"
              >
                Explore the Edit
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/new-arrivals"
                className="inline-flex items-center gap-2 border border-ivory/35 px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-ivory uppercase transition-colors hover:border-gold hover:text-gold"
              >
                New Arrivals
              </Link>
            </div>
          </div>

          {/* Right Editorial Hero Frame */}
          <div className="relative hidden lg:col-span-5 lg:block">
            <div className="relative overflow-hidden border border-gold/40 bg-wine-deep p-2.5">
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src="/images/placeholders/p-mehfil-1.svg"
                  alt="NITKI editorial couture kurti campaign placeholder"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between border border-gold/25 bg-ink/70 px-4 py-2.5">
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-gold uppercase">
                    Featured Silhouette
                  </p>
                  <p className="font-display text-xl text-ivory">
                    Mehfil Wine Chanderi
                  </p>
                </div>
                <Link
                  href="/products/mehfil-wine-chanderi-kurti"
                  className="text-[10px] font-medium tracking-[0.18em] text-gold uppercase hover:text-ivory"
                >
                  View &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER I: Brand Manifesto / Atelier Note */}
      <section className="mx-auto max-w-5xl px-6 py-20 text-center lg:py-28">
        <FabricReveal>
          <p className="eyebrow text-gold-text">Chapter I &middot; The Atelier</p>
          <h2 className="mt-4 font-display text-4xl font-normal leading-tight text-ink sm:text-5xl lg:text-6xl">
            Every thread carries the stillness of hand-finished craft.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {STORE_CONFIG.brandStoryPlaceholder}
          </p>
          <Link
            href="/about"
            className="editorial-link mt-8 text-xs font-semibold tracking-[0.2em] text-wine uppercase"
          >
            Read the House Story
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </FabricReveal>
      </section>

      {/* CHAPTER II: Four Signature Collections (Asymmetric Grid) */}
      <section className="border-t border-border-hairline bg-ivory-soft/45 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-gold-text">
                Chapter II &middot; Curated Chapters
              </p>
              <h2 className="mt-2 font-display text-4xl font-normal text-ink sm:text-5xl">
                Dress by Occasion
              </h2>
            </div>
            <Link
              href="/shop"
              className="editorial-link text-xs font-semibold tracking-[0.2em] text-wine uppercase"
            >
              Shop All Kurtis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((col, idx) => (
              <FabricReveal key={col.id} delay={idx * 0.06}>
                <Link
                  href={`/collections/${col.slug}`}
                  className={`group block ${idx % 2 === 1 ? "lg:mt-10" : ""}`}
                >
                  <div className="relative aspect-[3/4] overflow-hidden border border-border-hairline bg-ivory">
                    <img
                      src={col.bannerImageUrl}
                      alt={`${col.name} collection placeholder`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-4">
                    <h3 className="font-display text-2xl font-medium text-ink group-hover:text-wine">
                      {col.name}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">{col.tagline}</p>
                  </div>
                </Link>
              </FabricReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER III: Horizontal Lookbook */}
      <HorizontalLookbook products={lookbookProducts} />

      {/* CHAPTER IV: New Arrivals */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-gold-text">
              Chapter IV &middot; Fresh From the Loom
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal text-ink sm:text-5xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/new-arrivals"
            className="editorial-link text-xs font-semibold tracking-[0.2em] text-wine uppercase"
          >
            Explore New Arrivals
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* House Promises Strip */}
      <section className="border-t border-border-hairline bg-ivory-soft py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {[
            {
              icon: Ruler,
              title: "Inclusive Sizing XS–6XL",
              desc: "Pattern-graded independently across every silhouette with our Size Finder.",
            },
            {
              icon: Sparkles,
              title: "Honest Craft Details",
              desc: "Clear fabric notes, wash care, model height, and zero artificial urgency.",
            },
            {
              icon: Truck,
              title: "Pan-India Dispatch",
              desc: "Pincode delivery estimator and trackable courier updates at every step.",
            },
            {
              icon: ShieldCheck,
              title: "Verified Checkout",
              desc: "Razorpay Test Mode (UPI, Cards, Net Banking, Wallets) plus Cash on Delivery.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4">
              <Icon className="mt-1 h-5 w-5 shrink-0 text-gold-text" strokeWidth={1.5} />
              <div>
                <h3 className="font-display text-xl font-medium text-ink">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
