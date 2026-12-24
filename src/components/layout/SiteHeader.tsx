"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/components/providers/StoreProvider";

const COLLECTIONS = [
  { href: "/collections/everyday", label: "Everyday", note: "Mulmul & Cotton" },
  { href: "/collections/office", label: "Office", note: "Linen & Chanderi" },
  { href: "/collections/festive", label: "Festive", note: "Emerald & Zari" },
  { href: "/collections/wedding", label: "Wedding", note: "Wine Silk Heirlooms" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { cartCount, wishlistIds, openCart, openSearch } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [colOpen, setColOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setColOpen(false);
  }, [pathname]);

  if (pathname.startsWith("/admin")) return null;

  const isOverlay = isHome && !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isOverlay
            ? "bg-transparent text-ivory"
            : "border-b border-border-hairline bg-ivory/95 text-ink backdrop-blur-md"
        }`}
      >
        {/* Subtle announcement bar */}
        <div className="bg-wine px-4 py-1.5 text-center text-[10px] tracking-[0.2em] text-ivory uppercase sm:text-[11px]">
          <span>
            Complimentary shipping defaults to ₹2,499+ &middot; Sample Preview Mode
          </span>
        </div>

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-10">
          {/* Left: Mobile Menu + Desktop Nav */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-1 lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-7 text-xs font-medium tracking-[0.18em] uppercase lg:flex"
            >
              <Link href="/new-arrivals" className="editorial-link py-1">
                New Arrivals
              </Link>
              <Link href="/shop" className="editorial-link py-1">
                Shop
              </Link>
              <div
                className="relative"
                onMouseEnter={() => setColOpen(true)}
                onMouseLeave={() => setColOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setColOpen((v) => !v)}
                  aria-expanded={colOpen}
                  className="inline-flex items-center gap-1 py-1 tracking-[0.18em] uppercase"
                >
                  Collections
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <AnimatePresence>
                  {colOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-0 top-full pt-3"
                    >
                      <div className="w-60 border border-border-hairline bg-ivory p-2 text-ink shadow-xl">
                        {COLLECTIONS.map((col) => (
                          <Link
                            key={col.href}
                            href={col.href}
                            className="block px-4 py-2.5 transition-colors hover:bg-ivory-soft"
                          >
                            <div className="font-display text-lg font-medium tracking-wide">
                              {col.label}
                            </div>
                            <div className="text-[10px] tracking-[0.16em] text-gold-text uppercase">
                              {col.note}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <Link href="/about" className="editorial-link py-1">
                Atelier
              </Link>
            </nav>
          </div>

          {/* Center: Brand Wordmark */}
          <Link
            href="/"
            aria-label="NITKI Home"
            className="font-display text-2xl font-medium tracking-[0.28em] uppercase sm:text-3xl"
          >
            NITKI
          </Link>

          {/* Right: Utility Icons */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search kurtis"
              className="p-1.5 transition-opacity hover:opacity-70"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative hidden p-1.5 transition-opacity hover:opacity-70 sm:inline-flex"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-ink">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="Account"
              className="hidden p-1.5 transition-opacity hover:opacity-70 sm:inline-flex"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-1.5 p-1.5 transition-opacity hover:opacity-70"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
              <span className="tabular-nums text-[11px] font-semibold tracking-wider">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile menu"
              className="fixed inset-y-0 left-0 z-50 flex w-[84vw] max-w-sm flex-col bg-ivory text-ink shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-border-hairline px-6 py-5">
                <span className="font-display text-2xl tracking-[0.26em] uppercase">
                  NITKI
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1"
                >
                  <X className="h-5 w-5" strokeWidth={1.6} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="space-y-4">
                  {[
                    { href: "/new-arrivals", label: "New Arrivals" },
                    { href: "/shop", label: "Shop All Kurtis" },
                    { href: "/wishlist", label: `Wishlist (${wishlistIds.length})` },
                    { href: "/track-order", label: "Track Order" },
                    { href: "/size-guide", label: "Size Guide & Finder" },
                    { href: "/about", label: "About the Atelier" },
                    { href: "/contact", label: "Contact" },
                    { href: "/account", label: "Account" },
                    { href: "/admin", label: "Admin Panel" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block border-b border-border-hairline/60 pb-3 font-display text-2xl font-normal tracking-wide text-ink"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="mt-8">
                  <p className="eyebrow mb-4 text-gold-text">Collections</p>
                  <div className="grid grid-cols-2 gap-3">
                    {COLLECTIONS.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className="border border-border-hairline bg-ivory-soft px-3.5 py-3 text-center text-xs font-medium tracking-[0.15em] uppercase"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
