"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { STORE_CONFIG } from "@/lib/config/store";

export function SiteFooter() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  if (pathname.startsWith("/admin")) return null;

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("saving");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer className="jaali-subtle relative overflow-hidden bg-wine text-ivory">
      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-10 pt-20 lg:px-10">
        {/* Top Row: Brand & Newsletter */}
        <div className="grid grid-cols-1 gap-12 border-b border-ivory/15 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-display text-5xl tracking-[0.26em] uppercase">
              NITKI
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/75">
              {STORE_CONFIG.brandStoryPlaceholder}
            </p>
            <p className="mt-5 text-[11px] tracking-[0.18em] text-gold uppercase">
              XS to 6XL &middot; Crafted for Indian Silhouettes
            </p>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow text-gold">The Atelier Dispatch</p>
            <h3 className="mt-2 font-display text-3xl font-normal">
              Quiet notes on new weaves &amp; seasonal edits.
            </h3>
            <form onSubmit={handleSubscribe} className="mt-5 flex border-b border-ivory/40 pb-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-label="Email address for newsletter"
                className="w-full bg-transparent text-sm text-ivory placeholder:text-ivory/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "saving"}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-gold uppercase transition-opacity hover:opacity-80"
              >
                {status === "saving" ? "..." : "Join"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
            {status === "done" && (
              <p className="mt-2 text-xs text-gold">
                Thank you for joining the NITKI dispatch.
              </p>
            )}
            {status === "error" && (
              <p className="mt-2 text-xs text-ivory/80">
                Please enter a valid email address.
              </p>
            )}
          </div>
        </div>

        {/* Link Columns */}
        <div className="grid grid-cols-2 gap-10 border-b border-ivory/15 py-14 sm:grid-cols-4">
          <div>
            <p className="eyebrow mb-4 text-gold">Shop</p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li><Link href="/new-arrivals" className="hover:text-ivory">New Arrivals</Link></li>
              <li><Link href="/shop" className="hover:text-ivory">All Kurtis</Link></li>
              <li><Link href="/collections/everyday" className="hover:text-ivory">Everyday</Link></li>
              <li><Link href="/collections/office" className="hover:text-ivory">Office</Link></li>
              <li><Link href="/collections/festive" className="hover:text-ivory">Festive</Link></li>
              <li><Link href="/collections/wedding" className="hover:text-ivory">Wedding</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4 text-gold">Client Care</p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li><Link href="/track-order" className="hover:text-ivory">Track Order</Link></li>
              <li><Link href="/size-guide" className="hover:text-ivory">Size Guide &amp; Finder</Link></li>
              <li><Link href="/shipping" className="hover:text-ivory">Shipping Policy</Link></li>
              <li><Link href="/returns-exchange" className="hover:text-ivory">Returns &amp; Exchange</Link></li>
              <li><Link href="/faq" className="hover:text-ivory">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4 text-gold">House</p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li><Link href="/about" className="hover:text-ivory">About NITKI</Link></li>
              <li><Link href="/contact" className="hover:text-ivory">Contact Atelier</Link></li>
              <li><Link href="/privacy" className="hover:text-ivory">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-ivory">Terms of Service</Link></li>
              <li><Link href="/admin" className="hover:text-ivory">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4 text-gold">Concierge</p>
            <ul className="space-y-2 text-sm text-ivory/75">
              <li>{STORE_CONFIG.contact.email}</li>
              <li>WhatsApp: {STORE_CONFIG.contact.whatsappDisplay}</li>
              <li>Instagram: {STORE_CONFIG.contact.instagram}</li>
              <li className="pt-2 text-xs text-ivory/60">
                GSTIN: {STORE_CONFIG.gstin}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-ivory/60 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {STORE_CONFIG.brandName}. All rights reserved.</p>
          <p className="tracking-[0.14em] uppercase">
            Sample Preview Build &middot; Update Business Details in Store Config
          </p>
        </div>
      </div>
    </footer>
  );
}
