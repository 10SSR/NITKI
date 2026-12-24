import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STORE_CONFIG } from "@/lib/config/store";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About the Atelier",
  description: "The story, fabrics, and craftsmanship philosophy behind NITKI.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">The House</p>
        <h1 className="mt-2 font-display text-5xl font-normal sm:text-6xl">
          About NITKI
        </h1>
        <p className="mt-6 font-display text-2xl italic leading-relaxed text-wine sm:text-3xl">
          &ldquo;{STORE_CONFIG.brandStoryPlaceholder}&rdquo;
        </p>

        <div className="mt-12 space-y-6 border-t border-border-hairline pt-10 text-sm leading-relaxed text-ink-muted">
          <p>
            This page is designed to carry your founding note, weaver partnerships, and silhouette philosophy. All business copy, addresses, and policies are centralized inside{" "}
            <code className="bg-ivory-soft px-1.5 py-0.5 text-ink">
              src/lib/config/store.ts
            </code>{" "}
            for effortless editing before launch.
          </p>
          <p>
            Every NITKI garment is thoughtfully graded across ten sizes — from{" "}
            <strong className="text-ink">XS to 6XL</strong> — pairing quiet architectural lines with Indian natural textiles like cotton mulmul, Chanderi silk cotton, pure linen, tissue organza, and Banarasi silk.
          </p>
        </div>

        <Link
          href="/shop"
          className="mt-10 inline-flex items-center gap-2 bg-wine px-7 py-3.5 text-xs font-semibold tracking-[0.22em] text-ivory uppercase hover:bg-wine-deep"
        >
          Explore the Collection
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
