"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingBag,
  Ruler,
  MapPin,
  Bell,
  ChevronRight,
  ZoomIn,
  X,
  MessageSquare,
} from "lucide-react";
import type { Product } from "@/types/store";
import { KURTI_SIZES, type KurtiSize } from "@/lib/config/store";
import { formatINR } from "@/lib/utils";
import { useStore } from "@/components/providers/StoreProvider";
import { SizeFinder } from "@/components/shop/SizeFinderModal";
import { ProductCard } from "@/components/shop/ProductCard";

export function ProductDetailClient({
  product,
  completeTheLook,
  similarProducts,
}: {
  product: Product;
  completeTheLook: Product[];
  similarProducts: Product[];
}) {
  const { addToCart, isWishlisted, toggleWishlist, recordViewed, showToast } =
    useStore();
  const wishlisted = isWishlisted(product.id);

  const colors = Array.from(
    new Map(
      product.variants.map((v) => [
        v.colorName,
        { name: v.colorName, hex: v.colorHex },
      ])
    ).values()
  );

  const [selectedColor, setSelectedColor] = useState(colors[0]?.name || "");
  const [selectedSize, setSelectedSize] = useState<KurtiSize>("M");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeFinderOpen, setSizeFinderOpen] = useState(false);

  // Pincode check state
  const [pincode, setPincode] = useState("");
  const [pinStatus, setPinStatus] = useState<{
    loading: boolean;
    message?: string;
    ok?: boolean;
    cod?: boolean;
  }>({ loading: false });

  // Back in stock alert
  const [alertEmail, setAlertEmail] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  useEffect(() => {
    recordViewed(product.id);
    const firstAvail = product.variants.find(
      (v) => v.colorName === selectedColor && v.stockQty > 0
    );
    if (firstAvail) setSelectedSize(firstAvail.size);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const activeVariant = product.variants.find(
    (v) => v.colorName === selectedColor && v.size === selectedSize
  );
  const activeImage = product.media[activeImageIdx] || product.media[0];
  const isOutOfStock = !activeVariant || activeVariant.stockQty <= 0;

  function handleAddToBag() {
    if (!activeVariant || activeVariant.stockQty <= 0) return;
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
      imageUrl: product.media[0]?.url || "",
      qty: 1,
      maxStock: activeVariant.stockQty,
    });
  }

  async function handlePincodeCheck(e: React.FormEvent) {
    e.preventDefault();
    setPinStatus({ loading: true });
    try {
      const res = await fetch(
        `/api/pincode?pincode=${encodeURIComponent(pincode.trim())}`
      );
      const data = await res.json();
      setPinStatus({
        loading: false,
        ok: res.ok && data.serviceable,
        message: data.message,
        cod: data.codAvailable,
      });
    } catch {
      setPinStatus({
        loading: false,
        ok: false,
        message: "Unable to check delivery right now.",
      });
    }
  }

  async function handleStockAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!activeVariant || !alertEmail.trim()) return;
    const res = await fetch("/api/back-in-stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId: activeVariant.id,
        email: alertEmail.trim(),
      }),
    });
    if (res.ok) {
      setAlertSaved(true);
      showToast("We’ll notify you when this size returns");
    }
  }

  return (
    <div className="pb-24 pt-24 sm:pt-28">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex max-w-7xl items-center gap-2 px-6 py-4 text-[11px] tracking-[0.14em] text-ink-muted uppercase lg:px-10"
      >
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{product.name}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-10">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[3/4] overflow-hidden border border-border-hairline bg-ivory-soft">
            {activeImage && (
              <img
                src={activeImage.url}
                alt={activeImage.altText || product.name}
                className="h-full w-full cursor-zoom-in object-cover"
                onClick={() => setZoomOpen(true)}
              />
            )}
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 border border-gold/40 bg-ink/80 px-3 py-2 text-[10px] tracking-[0.18em] text-ivory uppercase backdrop-blur-sm"
            >
              <ZoomIn className="h-3.5 w-3.5 text-gold" />
              Zoom
            </button>
          </div>

          {product.media.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {product.media.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[3/4] overflow-hidden border ${
                    idx === activeImageIdx ? "border-wine ring-1 ring-wine" : "border-border-hairline"
                  }`}
                >
                  <img
                    src={m.url}
                    alt={m.altText}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Info Panel */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow text-gold-text">
              {product.fabric} &middot; {product.occasion}
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">{product.subtitle}</p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="tabular-nums font-display text-3xl font-semibold text-ink">
                {formatINR(product.basePricePaise)}
              </span>
              {product.compareAtPricePaise &&
                product.compareAtPricePaise > product.basePricePaise && (
                  <span className="tabular-nums text-sm text-ink-muted line-through">
                    {formatINR(product.compareAtPricePaise)}
                  </span>
                )}
              <span className="text-[11px] text-ink-muted">
                Inclusive of GST
              </span>
            </div>

            {/* Colour Swatches */}
            <div className="mt-7">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase">
                Colour: <span className="font-normal text-ink-muted">{selectedColor}</span>
              </p>
              <div className="mt-2.5 flex gap-3">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    aria-label={c.name}
                    className={`h-8 w-8 rounded-full border-2 p-0.5 ${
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

            {/* Size Selector */}
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase">
                  Size: <span className="font-normal text-ink-muted">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSizeFinderOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-wine underline underline-offset-4"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Size Finder
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-5 gap-2">
                {KURTI_SIZES.map((sz) => {
                  const v = product.variants.find(
                    (x) => x.colorName === selectedColor && x.size === sz
                  );
                  const out = !v || v.stockQty <= 0;
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`border py-2.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-wine bg-wine text-ivory"
                          : out
                          ? "border-border-hairline/60 text-ink-muted/45 line-through"
                          : "border-border-hairline bg-ivory hover:border-ink"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 text-xs text-ink-muted">
                {activeVariant && activeVariant.stockQty > 0
                  ? `Available in stock · SKU: ${activeVariant.sku}`
                  : "Currently out of stock in this size."}
              </p>

              {sizeFinderOpen && (
                <div className="mt-4">
                  <SizeFinder
                    onSelectSize={(sz) => {
                      setSelectedSize(sz);
                      setSizeFinderOpen(false);
                    }}
                  />
                </div>
              )}
            </div>

            {/* Primary Actions or Back-in-Stock Alert */}
            <div className="mt-7 space-y-3">
              {!isOutOfStock ? (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className="flex flex-1 items-center justify-center gap-2 bg-wine px-6 py-4 text-xs font-semibold tracking-[0.22em] text-ivory uppercase transition-colors hover:bg-wine-deep"
                  >
                    <ShoppingBag className="h-4 w-4 text-gold" strokeWidth={1.6} />
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                    className="flex w-14 items-center justify-center border border-ink/25 hover:border-wine hover:text-wine"
                  >
                    <Heart
                      className="h-5 w-5"
                      strokeWidth={1.5}
                      fill={wishlisted ? "currentColor" : "none"}
                    />
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleStockAlert}
                  className="border border-border-hairline bg-ivory-soft p-4"
                >
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase">
                    <Bell className="h-4 w-4 text-gold-text" />
                    Back-in-Stock Alert ({selectedSize})
                  </p>
                  {alertSaved ? (
                    <p className="mt-2 text-xs text-emerald">
                      Registered. We’ll email you as soon as this size returns.
                    </p>
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="email"
                        required
                        value={alertEmail}
                        onChange={(e) => setAlertEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="flex-1 border border-border-hairline bg-ivory px-3 py-2 text-xs focus:border-wine focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-ink px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-ivory uppercase"
                      >
                        Notify Me
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* Pincode Checker */}
            <div className="mt-8 border-t border-border-hairline pt-6">
              <p className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
                <MapPin className="h-3.5 w-3.5 text-gold-text" />
                Check Delivery by Pincode
              </p>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit PIN"
                  className="flex-1 border border-border-hairline bg-ivory px-3 py-2.5 text-xs focus:border-wine focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={pinStatus.loading}
                  className="border border-ink px-5 py-2.5 text-xs font-medium tracking-[0.16em] uppercase hover:bg-ink hover:text-ivory"
                >
                  {pinStatus.loading ? "..." : "Check"}
                </button>
              </form>
              {pinStatus.message && (
                <p
                  className={`mt-2 text-xs ${
                    pinStatus.ok ? "text-emerald" : "text-error"
                  }`}
                >
                  {pinStatus.message}
                  {pinStatus.ok && pinStatus.cod ? " · Cash on Delivery available." : ""}
                </p>
              )}
            </div>

            {/* Specifications */}
            <div className="mt-8 space-y-4 border-t border-border-hairline pt-6 text-sm">
              <p className="leading-relaxed text-ink-muted">{product.description}</p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border-hairline/70 pt-4 text-xs">
                <div><dt className="text-ink-muted uppercase tracking-wider">Fabric</dt><dd className="mt-0.5 font-medium">{product.fabric}</dd></div>
                <div><dt className="text-ink-muted uppercase tracking-wider">Length</dt><dd className="mt-0.5 font-medium">{product.lengthType}</dd></div>
                <div><dt className="text-ink-muted uppercase tracking-wider">Sleeve</dt><dd className="mt-0.5 font-medium">{product.sleeveType}</dd></div>
                <div><dt className="text-ink-muted uppercase tracking-wider">Neckline</dt><dd className="mt-0.5 font-medium">{product.neckline}</dd></div>
                <div><dt className="text-ink-muted uppercase tracking-wider">Fit</dt><dd className="mt-0.5 font-medium">{product.fit}</dd></div>
                <div><dt className="text-ink-muted uppercase tracking-wider">Model Note</dt><dd className="mt-0.5 font-medium">{product.modelHeight}, wearing {product.modelSizeWorn}</dd></div>
              </dl>
              <div className="border-t border-border-hairline/70 pt-4 text-xs">
                <p className="font-semibold uppercase tracking-wider text-ink">Wash &amp; Care</p>
                <p className="mt-1 text-ink-muted">{product.washCare}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Buyer Reviews (Honest Empty State — Zero Fake Reviews) */}
      <section className="mx-auto mt-20 max-w-7xl border-t border-border-hairline px-6 pt-16 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-gold-text">Client Notes</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">
              Verified Buyer Reviews
            </h2>
          </div>
        </div>
        <div className="mt-8 border border-border-hairline bg-ivory-soft/45 p-8 text-center">
          <MessageSquare className="mx-auto h-7 w-7 text-gold" strokeWidth={1.3} />
          <p className="mt-3 font-display text-2xl text-ink">
            No verified reviews yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-ink-muted">
            NITKI never publishes synthetic reviews. Verified buyers can share fit feedback and photos after their order is delivered.
          </p>
        </div>
      </section>

      {/* Complete the Look */}
      {completeTheLook.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-6 lg:px-10">
          <p className="eyebrow text-gold-text">Curated Pairing</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">
            Complete the Look
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {completeTheLook.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Similar Silhouettes */}
      {similarProducts.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-6 lg:px-10">
          <p className="eyebrow text-gold-text">You May Also Love</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">
            Similar Silhouettes
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Zoom Lightbox */}
      {zoomOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/90 p-6"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom"
            className="absolute right-6 top-6 text-ivory hover:text-gold"
          >
            <X className="h-7 w-7" />
          </button>
          <img
            src={activeImage.url}
            alt={activeImage.altText}
            className="max-h-[90vh] w-auto object-contain"
          />
        </div>
      )}
    </div>
  );
}
