import React from "react";
import { STORE_CONFIG } from "@/lib/config/store";
import { formatINR } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Shipping Policy",
  description: "Shipping details and estimated dispatch timelines for NITKI.",
  path: "/shipping",
});

export default function ShippingPage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Policy Template · Editable</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">Shipping Policy</h1>
        <div className="mt-8 space-y-5 border-t border-border-hairline pt-8 text-sm leading-relaxed text-ink-muted">
          <p>
            <strong className="text-ink">Preview defaults (editable in src/lib/config/store.ts):</strong>{" "}
            Complimentary shipping on orders above{" "}
            {formatINR(STORE_CONFIG.commerce.freeShippingThresholdPaise)}. Standard flat shipping of{" "}
            {formatINR(STORE_CONFIG.commerce.flatShippingPaise)} applies below this threshold.
          </p>
          <p>
            Pan-India delivery estimates vary by pincode zone (typically 2–7 business days after dispatch). Check your exact pincode directly on any product page.
          </p>
        </div>
      </div>
    </div>
  );
}
