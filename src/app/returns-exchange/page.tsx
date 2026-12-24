import React from "react";
import Link from "next/link";
import { STORE_CONFIG } from "@/lib/config/store";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Returns & Exchange",
  description: "Return and size exchange guidelines for NITKI.",
  path: "/returns-exchange",
});

export default function ReturnsPage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Policy Template · Editable</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Returns &amp; Exchange
        </h1>
        <div className="mt-8 space-y-5 border-t border-border-hairline pt-8 text-sm leading-relaxed text-ink-muted">
          <p>
            <strong className="text-ink">Preview default window:</strong>{" "}
            {STORE_CONFIG.commerce.returnWindowDays} days from delivery (editable in{" "}
            <code className="bg-ivory-soft px-1">src/lib/config/store.ts</code> once your final policy is decided).
          </p>
          <p>
            Initiate an exchange or return request anytime from the{" "}
            <Link href="/track-order" className="text-wine underline underline-offset-4">
              Track Order
            </Link>{" "}
            page using your order number.
          </p>
        </div>
      </div>
    </div>
  );
}
