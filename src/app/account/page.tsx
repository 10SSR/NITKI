"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, ArrowRight } from "lucide-react";

export default function AccountPage() {
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [value, setValue] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setSent(true);
  }

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-xl px-6">
        <p className="eyebrow text-gold-text">Client Portal</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Sign In to NITKI
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Access saved addresses, order history, returns, and wishlist. (Connect Supabase Auth keys in `.env.local` for live OTP delivery.)
        </p>

        <div className="mt-8 border border-border-hairline bg-ivory-soft/50 p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 border border-border-hairline bg-ivory text-xs font-medium uppercase tracking-[0.16em]">
            <button
              type="button"
              onClick={() => { setMode("email"); setSent(false); }}
              className={`inline-flex items-center justify-center gap-2 py-3 ${
                mode === "email" ? "bg-wine text-ivory" : "text-ink-muted"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </button>
            <button
              type="button"
              onClick={() => { setMode("phone"); setSent(false); }}
              className={`inline-flex items-center justify-center gap-2 py-3 ${
                mode === "phone" ? "bg-wine text-ivory" : "text-ink-muted"
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              Phone OTP
            </button>
          </div>

          {sent ? (
            <div className="space-y-3 text-sm">
              <p className="font-medium text-emerald">
                Preview mode: {mode === "email" ? "magic sign-in link" : "OTP"} prepared for {value}.
              </p>
              <p className="text-xs text-ink-muted">
                You can also browse and check out immediately as a guest without logging in.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-wine uppercase"
              >
                Continue Shopping
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                required
                type={mode === "email" ? "email" : "tel"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={
                  mode === "email" ? "you@example.com" : "+91 98765 43210"
                }
                className="w-full border border-border-hairline bg-ivory px-4 py-3 text-sm focus:border-wine focus:outline-none"
              />
              <button
                type="submit"
                className="w-full bg-wine py-3.5 text-xs font-semibold tracking-[0.2em] text-ivory uppercase hover:bg-wine-deep"
              >
                {mode === "email" ? "Send Sign-In Link" : "Send OTP"}
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 flex justify-between text-xs text-ink-muted">
          <Link href="/track-order" className="hover:text-wine underline underline-offset-4">
            Track a guest order
          </Link>
          <Link href="/wishlist" className="hover:text-wine underline underline-offset-4">
            View wishlist
          </Link>
        </div>
      </div>
    </div>
  );
}
