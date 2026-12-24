/**
 * Central Store Configuration (Single Source of Truth)
 * ---------------------------------------------------
 * Replace any "[PLACEHOLDER]" / "TBD" business details below once finalised.
 * All policies, shipping thresholds, tax settings, and contact links read from here
 * so you never have to hunt across components.
 */

export const STORE_CONFIG = {
  brandName: "NITKI",
  tagline: "Indian Couture Kurtis — Tailored in Quiet Grandeur",
  // TODO: Replace with your final 2–3 line brand story and meaning of NITKI
  brandStoryPlaceholder:
    "[Brand story placeholder — share what NITKI means and your atelier origin story to update this editorial copy in src/lib/config/store.ts.]",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  // Legal & Tax Details (update once registered)
  legalName: "NITKI Apparel Studio [Placeholder]",
  gstin: "TBD — Not Registered Yet",
  sellerState: "Maharashtra", // Used to split CGST+SGST vs IGST on invoices
  sellerStateCode: "27",

  // Contact Placeholders
  contact: {
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "910000000000",
    whatsappDisplay: "[+91 XXXXX XXXXX]",
    email: "concierge@nitki.example",
    instagram: "@nitki.studio",
    address: "[Atelier address placeholder — City, State, PIN]",
    hours: "Mon–Sat, 10:30 AM – 7:00 PM IST",
  },

  // Configurable Commerce Defaults (easily updated before launch)
  commerce: {
    currency: "INR",
    freeShippingThresholdPaise: 249900, // ₹2,499
    flatShippingPaise: 14900, // ₹149
    giftWrapPaise: 19900, // ₹199
    codMaxOrderPaise: 1500000, // ₹15,000
    codFeePaise: 0, // Set e.g. 9900 for ₹99 COD fee
    returnWindowDays: 7, // Editable placeholder policy
    defaultHsnCode: "6206",
  },

  // Notice displayed softly inside preview mode
  isPreviewConfig: true,
} as const;

export const KURTI_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "2XL",
  "3XL",
  "4XL",
  "5XL",
  "6XL",
] as const;

export type KurtiSize = (typeof KURTI_SIZES)[number];

export const SIZE_CHART = [
  { size: "XS" as KurtiSize, bust: 32, waist: 26, hip: 35, shoulder: 13.5, length: 44 },
  { size: "S" as KurtiSize, bust: 34, waist: 28, hip: 37, shoulder: 14.0, length: 44 },
  { size: "M" as KurtiSize, bust: 36, waist: 30, hip: 39, shoulder: 14.5, length: 45 },
  { size: "L" as KurtiSize, bust: 38, waist: 32, hip: 41, shoulder: 15.0, length: 45 },
  { size: "XL" as KurtiSize, bust: 40, waist: 34, hip: 43, shoulder: 15.5, length: 46 },
  { size: "2XL" as KurtiSize, bust: 42, waist: 36, hip: 45, shoulder: 16.0, length: 46 },
  { size: "3XL" as KurtiSize, bust: 44, waist: 38, hip: 47, shoulder: 16.5, length: 47 },
  { size: "4XL" as KurtiSize, bust: 46, waist: 40, hip: 49, shoulder: 17.0, length: 47 },
  { size: "5XL" as KurtiSize, bust: 48, waist: 42, hip: 51, shoulder: 17.5, length: 48 },
  { size: "6XL" as KurtiSize, bust: 50, waist: 44, hip: 53, shoulder: 18.0, length: 48 },
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;
