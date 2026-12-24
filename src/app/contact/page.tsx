"use client";

import React, { useState } from "react";
import { STORE_CONFIG } from "@/lib/config/store";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p className="eyebrow text-gold-text">Concierge</p>
          <h1 className="mt-2 font-display text-5xl font-normal">Contact Us</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            Questions about sizing, custom drape recommendations, or an order? Write to our studio team.
          </p>
          <dl className="mt-8 space-y-4 border-t border-border-hairline pt-6 text-sm">
            <div><dt className="eyebrow text-ink-muted">Email</dt><dd className="mt-1">{STORE_CONFIG.contact.email}</dd></div>
            <div><dt className="eyebrow text-ink-muted">WhatsApp</dt><dd className="mt-1">{STORE_CONFIG.contact.whatsappDisplay}</dd></div>
            <div><dt className="eyebrow text-ink-muted">Instagram</dt><dd className="mt-1">{STORE_CONFIG.contact.instagram}</dd></div>
            <div><dt className="eyebrow text-ink-muted">Atelier</dt><dd className="mt-1">{STORE_CONFIG.contact.address}</dd></div>
            <div><dt className="eyebrow text-ink-muted">Hours</dt><dd className="mt-1">{STORE_CONFIG.contact.hours}</dd></div>
          </dl>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 border border-border-hairline bg-ivory-soft/50 p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-display text-3xl font-medium">Send a Note</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className="border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none" />
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" className="border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone (optional)" className="border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none" />
            <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Subject" className="border border-border-hairline bg-ivory px-3.5 py-2.5 text-sm focus:border-wine focus:outline-none" />
          </div>
          <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" className="w-full border border-border-hairline bg-ivory p-3.5 text-sm focus:border-wine focus:outline-none" />
          <button type="submit" disabled={status === "sending"} className="bg-wine px-8 py-3.5 text-xs font-semibold tracking-[0.2em] text-ivory uppercase hover:bg-wine-deep">
            {status === "sending" ? "Sending..." : "Send Message"}
          </button>
          {status === "sent" && <p className="text-xs text-emerald">Thank you — your message has been received.</p>}
          {status === "error" && <p className="text-xs text-error">Please complete all required fields correctly.</p>}
        </form>
      </div>
    </div>
  );
}
