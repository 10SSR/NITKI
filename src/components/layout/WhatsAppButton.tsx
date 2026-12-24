"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { STORE_CONFIG } from "@/lib/config/store";

export function WhatsAppButton() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const href = `https://wa.me/${STORE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello NITKI Atelier, I have a question about a kurti."
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NITKI on WhatsApp"
      className="no-print fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-gold/50 bg-emerald px-4 py-3 text-xs font-medium tracking-[0.14em] text-ivory uppercase shadow-xl transition-transform duration-200 hover:-translate-y-0.5 hover:bg-emerald-deep"
    >
      <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.8} />
      <span className="hidden sm:inline">Concierge</span>
    </a>
  );
}
