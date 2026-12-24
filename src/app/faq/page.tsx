import React from "react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "FAQ",
  description: "Frequently asked questions about NITKI sizing, orders, shipping, and care.",
  path: "/faq",
});

const FAQS = [
  {
    q: "What sizes do you offer?",
    a: "Every NITKI silhouette is graded from XS to 6XL. Use our interactive Size Finder on any product page or the Size Guide for bust, waist, and hip guidance.",
  },
  {
    q: "Do I need an account to place an order?",
    a: "No. Guest checkout is supported directly, and you can track your order anytime using your order number.",
  },
  {
    q: "Which payment methods are supported?",
    a: "UPI, credit/debit cards, net banking, and wallets via Razorpay (Test Mode in this preview build), plus Cash on Delivery (COD) for eligible pincodes.",
  },
  {
    q: "How do I replace placeholder prices, policies, and photos?",
    a: "Update business details in src/lib/config/store.ts and swap placeholder SVGs inside public/images/placeholders/ (or connect Supabase Storage).",
  },
];

export default function FaqPage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Help</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <div className="mt-10 divide-y divide-border-hairline border-y border-border-hairline">
          {FAQS.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer items-center justify-between font-display text-2xl font-medium text-ink">
                {item.q}
                <span className="text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
