import React from "react";
import { STORE_CONFIG } from "@/lib/config/store";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms of Service",
  description: "Terms and conditions for shopping on NITKI.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Legal Template · Editable</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">Terms of Service</h1>
        <div className="mt-8 space-y-4 border-t border-border-hairline pt-8 text-sm leading-relaxed text-ink-muted">
          <p>
            These terms govern orders placed with {STORE_CONFIG.legalName}. Final business registration, GSTIN ({STORE_CONFIG.gstin}), and legal jurisdiction should be updated prior to public launch.
          </p>
          <p>
            All displayed prices are in Indian Rupees (INR) and include applicable GST calculated at checkout.
          </p>
        </div>
      </div>
    </div>
  );
}
