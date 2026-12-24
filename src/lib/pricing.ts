import { STORE_CONFIG } from "@/lib/config/store";
import type { CartItem, Coupon, PaymentMethod } from "@/types/store";

export interface PricingBreakdown {
  subtotalPaise: number;
  discountPaise: number;
  giftWrapPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalGstPaise: number;
  totalPaise: number;
  amountToFreeShippingPaise: number;
  freeShippingProgressPercent: number;
  isIntraState: boolean;
}

export function validateCoupon(
  coupon: Coupon | null | undefined,
  subtotalPaise: number
): { valid: boolean; reason?: string; discountPaise: number } {
  if (!coupon) {
    return { valid: false, reason: "Coupon code not found.", discountPaise: 0 };
  }
  if (!coupon.isActive) {
    return { valid: false, reason: "This coupon is no longer active.", discountPaise: 0 };
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, reason: "Coupon usage limit reached.", discountPaise: 0 };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    const minRs = Math.round(coupon.minOrderPaise / 100);
    return {
      valid: false,
      reason: `Minimum order value of ₹${minRs.toLocaleString("en-IN")} required.`,
      discountPaise: 0,
    };
  }

  let discount =
    coupon.type === "percentage"
      ? Math.round((subtotalPaise * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscountPaise != null) {
    discount = Math.min(discount, coupon.maxDiscountPaise);
  }
  discount = Math.min(discount, subtotalPaise);

  return { valid: true, discountPaise: discount };
}

/**
 * Computes authoritative order totals in integer paise.
 * Prices on NITKI are GST-inclusive (standard Indian retail MRP practice),
 * so GST is back-calculated cleanly for tax invoice display.
 */
export function calculatePricing(params: {
  items: Pick<CartItem, "unitPricePaise" | "qty" | "gstRatePercent">[];
  coupon?: Coupon | null;
  giftWrap?: boolean;
  paymentMethod?: PaymentMethod;
  billingState?: string;
}): PricingBreakdown {
  const {
    items,
    coupon = null,
    giftWrap = false,
    paymentMethod = "razorpay",
    billingState = STORE_CONFIG.sellerState,
  } = params;

  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.qty,
    0
  );

  const couponResult = coupon
    ? validateCoupon(coupon, subtotalPaise)
    : { valid: false, discountPaise: 0 };
  const discountPaise = couponResult.valid ? couponResult.discountPaise : 0;

  const discountedSubtotal = Math.max(0, subtotalPaise - discountPaise);

  const giftWrapPaise =
    giftWrap && items.length > 0 ? STORE_CONFIG.commerce.giftWrapPaise : 0;

  const qualifiesForFreeShipping =
    discountedSubtotal >= STORE_CONFIG.commerce.freeShippingThresholdPaise;
  const shippingPaise =
    items.length === 0 || qualifiesForFreeShipping
      ? 0
      : STORE_CONFIG.commerce.flatShippingPaise;

  const codFeePaise =
    paymentMethod === "cod" && items.length > 0
      ? STORE_CONFIG.commerce.codFeePaise
      : 0;

  const totalPaise = discountedSubtotal + giftWrapPaise + shippingPaise + codFeePaise;

  // Back-calculate GST from GST-inclusive line items after proportional discount
  let totalGstPaise = 0;
  let taxablePaise = 0;

  if (subtotalPaise > 0) {
    const discountRatio = discountedSubtotal / subtotalPaise;
    for (const item of items) {
      const lineGross = Math.round(item.unitPricePaise * item.qty * discountRatio);
      const rate = item.gstRatePercent || 12;
      const lineTaxable = Math.round((lineGross * 100) / (100 + rate));
      taxablePaise += lineTaxable;
      totalGstPaise += lineGross - lineTaxable;
    }
  }

  const isIntraState =
    billingState.trim().toLowerCase() ===
    STORE_CONFIG.sellerState.trim().toLowerCase();

  const cgstPaise = isIntraState ? Math.floor(totalGstPaise / 2) : 0;
  const sgstPaise = isIntraState ? totalGstPaise - cgstPaise : 0;
  const igstPaise = isIntraState ? 0 : totalGstPaise;

  const threshold = STORE_CONFIG.commerce.freeShippingThresholdPaise;
  const amountToFreeShippingPaise = Math.max(0, threshold - discountedSubtotal);
  const freeShippingProgressPercent = Math.min(
    100,
    threshold > 0 ? Math.round((discountedSubtotal / threshold) * 100) : 100
  );

  return {
    subtotalPaise,
    discountPaise,
    giftWrapPaise,
    shippingPaise,
    codFeePaise,
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    totalGstPaise,
    totalPaise,
    amountToFreeShippingPaise,
    freeShippingProgressPercent,
    isIntraState,
  };
}
