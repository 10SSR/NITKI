# NITKI — Couture Women's Kurti E-Commerce Store

A production-ready Next.js (App Router) storefront and operations console for **NITKI**, designed with an Indian couture editorial aesthetic (`#3B0A1E` deep wine, `#F7F1E8` ivory, `#B8934A` antique gold, `#0F4C3A` emerald, `#151112` ink), `Cormorant Garamond` + `Manrope` typography, signature scroll-drawn gold thread, subtle Mughal jaali patterns, and Lenis + Motion + GSAP choreography.

---

## Quick Start (Local Preview)

Works immediately out of the box with a clean preview data adapter before live credentials are added.

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` (storefront) and `http://localhost:3000/admin` (operations console).

Sample coupons pre-loaded for testing:
- `WELCOME10` — 10% off above ₹1,999 (up to ₹1,000)
- `NITKI500` — Flat ₹500 off above ₹3,499

---

## Updating Business Details & Imagery

All editable placeholders are centralized in one file:
- **`src/lib/config/store.ts`** — brand story, GSTIN, seller state (CGST/SGST vs IGST), WhatsApp number, email, Instagram, address, shipping threshold/fee, COD limit, return window, and size chart.
- **`public/images/placeholders/`** — clearly labelled couture placeholder SVGs. Replace with your photoshoot `.jpg`/`.webp` files or Supabase Storage URLs.

---

## Connecting Live Supabase & Razorpay Test Mode

1. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID` (Test Mode key)
   - `RAZORPAY_KEY_SECRET`
2. Run the SQL migration inside Supabase SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
3. Create public storage buckets in Supabase:
   - `product-media`
   - `banners`
   - `review-photos`

---

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Editorial Home, stitch-by-stitch wordmark, gold scroll-thread, horizontal lookbook |
| `/new-arrivals` | Latest releases |
| `/shop` | Full catalogue with 9 facet filters (XS–6XL, colour, price, fabric, length, sleeve, neckline, fit, occasion) |
| `/collections/[slug]` | `everyday`, `office`, `festive`, `wedding` |
| `/products/[slug]` | Zoom gallery, swatches, stock per size, Size Finder, pincode checker, Complete the Look, back-in-stock alert |
| `/wishlist`, `/cart`, `/checkout` | Saved edit, coupons, free-shipping bar, gift wrap, guest checkout, Razorpay Test Mode + COD |
| `/track-order` | Order tracking timeline & return/exchange requests |
| `/orders/[orderNumber]/invoice` | Printable GST Tax Invoice |
| `/account` | Email / Phone OTP login UI |
| `/admin` | Dashboard KPIs, real low-stock alerts, orders, returns, products + CSV upload preview, coupons |

---

## Verification & Deployment

```bash
npm run typecheck
npm run build
```

Deploy directly to **Vercel**, configuring the environment variables from `.env.example` in the Vercel project settings.
