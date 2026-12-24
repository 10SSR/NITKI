import { NextResponse } from "next/server";
import { findCouponByCode } from "@/lib/data/repository";
import { validateCoupon } from "@/lib/pricing";

export async function POST(req: Request) {
  try {
    const { code, subtotalPaise } = await req.json();
    const coupon = findCouponByCode(String(code || ""));
    const result = validateCoupon(coupon, Number(subtotalPaise) || 0);
    if (!result.valid || !coupon) {
      return NextResponse.json(
        { valid: false, message: result.reason || "Invalid coupon code." },
        { status: 400 }
      );
    }
    return NextResponse.json({
      valid: true,
      coupon,
      discountPaise: result.discountPaise,
    });
  } catch {
    return NextResponse.json({ valid: false, message: "Could not validate coupon." }, { status: 400 });
  }
}
