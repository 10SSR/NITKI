import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { GoldScrollThread } from "@/components/motion/GoldScrollThread";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { QuickViewModal } from "@/components/shop/QuickViewModal";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { STORE_CONFIG } from "@/lib/config/store";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${STORE_CONFIG.brandName} — ${STORE_CONFIG.tagline}`,
    template: `%s | ${STORE_CONFIG.brandName}`,
  },
  description:
    "NITKI is a premium Indian women's kurti label crafting Everyday, Office, Festive, and Wedding silhouettes in sizes XS to 6XL.",
  metadataBase: new URL(STORE_CONFIG.siteUrl),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-ivory text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-wine focus:px-4 focus:py-2 focus:text-xs focus:tracking-widest focus:text-ivory focus:uppercase"
        >
          Skip to content
        </a>

        <LenisProvider>
          <StoreProvider>
            <GoldScrollThread />
            <SiteHeader />
            <main id="main-content" className="min-h-[70vh]">
              {children}
            </main>
            <SiteFooter />
            <CartDrawer />
            <SearchOverlay />
            <QuickViewModal />
            <WhatsAppButton />
          </StoreProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
