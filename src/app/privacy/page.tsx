import React from "react";
import { STORE_CONFIG } from "@/lib/config/store";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How NITKI collects, uses, and protects your personal information.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Legal Template · Editable</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">Privacy Policy</h1>
        <div className="mt-8 space-y-4 border-t border-border-hairline pt-8 text-sm leading-relaxed text-ink-muted">
          <p>
            {STORE_CONFIG.legalName} collects only the contact and delivery information required to fulfil your orders, provide order status updates, and handle returns or exchanges.
          </p>
          <p>
            Payment details are processed securely through Razorpay and are never stored on NITKI servers. For privacy requests, contact {STORE_CONFIG.contact.email}.
          </p>
        </div>
      </div>
    </div>
  );
}
