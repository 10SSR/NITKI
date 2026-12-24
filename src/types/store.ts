import type { KurtiSize } from "@/lib/config/store";

export type UserRole = "customer" | "staff" | "admin";

export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentMethod = "razorpay" | "cod";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type ReturnType = "return" | "exchange";
export type ReturnStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "picked_up"
  | "received"
  | "completed";

export interface Collection {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  bannerImageUrl: string;
  accentHex: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductMedia {
  id: string;
  productId: string;
  colorName?: string | null;
  mediaType: "image" | "video";
  url: string;
  altText: string;
  sortOrder: number;
  isPrimary: boolean;
  isHover: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: KurtiSize;
  stockQty: number;
  lowStockThreshold: number;
  priceOverridePaise?: number | null;
  isActive: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  basePricePaise: number;
  compareAtPricePaise?: number | null;
  gstRatePercent: number;
  hsnCode: string;
  fabric: string;
  lengthType: string;
  sleeveType: string;
  neckline: string;
  fit: string;
  occasion: string;
  washCare: string;
  modelHeight: string;
  modelSizeWorn: KurtiSize;
  isNewArrival: boolean;
  isFeatured: boolean;
  isActive: boolean;
  collections: string[];
  variants: ProductVariant[];
  media: ProductMedia[];
  completeTheLookIds?: string[];
  similarIds?: string[];
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  fitFeedback: "runs_small" | "true_to_size" | "runs_large";
  photoUrls: string[];
  isVerifiedBuyer: boolean;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number; // percent (e.g. 10) or paise (e.g. 50000)
  minOrderPaise: number;
  maxDiscountPaise?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  isActive: boolean;
  description: string;
}

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  colorName: string;
  colorHex: string;
  size: KurtiSize;
  sku: string;
  unitPricePaise: number;
  gstRatePercent: number;
  hsnCode: string;
  imageUrl: string;
  qty: number;
  maxStock: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string;
  productName: string;
  sku: string;
  colorName: string;
  size: KurtiSize;
  imageUrl: string;
  hsnCode: string;
  unitPricePaise: number;
  gstRatePercent: number;
  qty: number;
  lineTotalPaise: number;
}

export interface OrderEvent {
  id: string;
  status: OrderStatus;
  note: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  guestEmail: string;
  guestPhone: string;
  shippingAddress: ShippingAddress;
  billingState: string;
  subtotalPaise: number;
  discountPaise: number;
  giftWrapPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalPaise: number;
  couponCode?: string | null;
  giftWrap: boolean;
  giftMessage?: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  status: OrderStatus;
  trackingCarrier?: string | null;
  trackingAwb?: string | null;
  items: OrderItem[];
  events: OrderEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface ReturnRequest {
  id: string;
  orderNumber: string;
  itemName: string;
  sku: string;
  customerEmail: string;
  type: ReturnType;
  reason: string;
  requestedSize?: KurtiSize | null;
  status: ReturnStatus;
  adminNote?: string | null;
  createdAt: string;
}

export interface Banner {
  id: string;
  placement: "hero" | "editorial_strip" | "lookbook" | "announcement";
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductFilterParams {
  q?: string;
  collection?: string;
  newArrivals?: boolean;
  sizes?: KurtiSize[];
  colors?: string[];
  fabrics?: string[];
  lengths?: string[];
  sleeves?: string[];
  necklines?: string[];
  fits?: string[];
  occasions?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "newest" | "price_asc" | "price_desc";
}
