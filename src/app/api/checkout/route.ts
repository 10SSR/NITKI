import { NextResponse } from "next/server";
import { z } from "zod";
import {
  findCouponByCode,
  getAllProducts,
  saveOrder,
} from "@/lib/data/repository";
import { calculatePricing } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/utils";
import { STORE_CONFIG } from "@/lib/config/store";
import type { Order, OrderItem } from "@/types/store";

const checkoutSchema = z.object({
  address: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(10),
    email: z.string().email(),
    line1: z.string().min(4),
    line2: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().regex(/^[1-9][0-9]{5}$/),
  }),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string(),
        qty: z.number().int().min(1).max(10),
      })
    )
    .min(1),
  couponCode: z.string().optional(),
  giftWrap: z.boolean().optional(),
  giftMessage: z.string().max(240).optional(),
  paymentMethod: z.enum(["razorpay", "cod"]),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = checkoutSchema.parse(raw);

    // Authoritative server-side item & price lookup (never trust client prices)
    const catalogue = getAllProducts();
    const verifiedLines: {
      unitPricePaise: number;
      qty: number;
      gstRatePercent: number;
      orderItem: Omit<OrderItem, "id" | "orderId">;
    }[] = [];

    for (const line of parsed.items) {
      const product = catalogue.find((p) => p.id === line.productId);
      const variant = product?.variants.find((v) => v.id === line.variantId);
      if (!product || !variant) {
        return NextResponse.json(
          { error: "One or more selected items are no longer available." },
          { status: 400 }
        );
      }
      if (variant.stockQty < line.qty) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name} (${variant.size}).` },
          { status: 400 }
        );
      }
      const unitPricePaise = variant.priceOverridePaise ?? product.basePricePaise;
      verifiedLines.push({
        unitPricePaise,
        qty: line.qty,
        gstRatePercent: product.gstRatePercent,
        orderItem: {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          sku: variant.sku,
          colorName: variant.colorName,
          size: variant.size,
          imageUrl: product.media[0]?.url || "",
          hsnCode: product.hsnCode,
          unitPricePaise,
          gstRatePercent: product.gstRatePercent,
          qty: line.qty,
          lineTotalPaise: unitPricePaise * line.qty,
        },
      });
    }

    const coupon = parsed.couponCode
      ? findCouponByCode(parsed.couponCode)
      : null;

    const pricing = calculatePricing({
      items: verifiedLines,
      coupon,
      giftWrap: Boolean(parsed.giftWrap),
      paymentMethod: parsed.paymentMethod,
      billingState: parsed.address.state,
    });

    if (
      parsed.paymentMethod === "cod" &&
      pricing.totalPaise > STORE_CONFIG.commerce.codMaxOrderPaise
    ) {
      return NextResponse.json(
        { error: "Order exceeds Cash on Delivery limit. Please pay online." },
        { status: 400 }
      );
    }

    const orderNumber = generateOrderNumber();
    const orderId = `ord-${Date.now()}`;
    const now = new Date().toISOString();

    const order: Order = {
      id: orderId,
      orderNumber,
      guestEmail: parsed.address.email,
      guestPhone: parsed.address.phone,
      shippingAddress: parsed.address,
      billingState: parsed.address.state,
      subtotalPaise: pricing.subtotalPaise,
      discountPaise: pricing.discountPaise,
      giftWrapPaise: pricing.giftWrapPaise,
      shippingPaise: pricing.shippingPaise,
      codFeePaise: pricing.codFeePaise,
      taxablePaise: pricing.taxablePaise,
      cgstPaise: pricing.cgstPaise,
      sgstPaise: pricing.sgstPaise,
      igstPaise: pricing.igstPaise,
      totalPaise: pricing.totalPaise,
      couponCode: pricing.discountPaise > 0 ? coupon?.code || null : null,
      giftWrap: Boolean(parsed.giftWrap),
      giftMessage: parsed.giftMessage || null,
      paymentMethod: parsed.paymentMethod,
      paymentStatus: parsed.paymentMethod === "cod" ? "pending" : "paid",
      razorpayOrderId:
        parsed.paymentMethod === "razorpay" ? `order_test_${Date.now()}` : null,
      razorpayPaymentId:
        parsed.paymentMethod === "razorpay" ? `pay_test_${Date.now()}` : null,
      status: "confirmed",
      items: verifiedLines.map((l, idx) => ({
        ...l.orderItem,
        id: `${orderId}-item-${idx + 1}`,
        orderId,
      })),
      events: [
        {
          id: `${orderId}-evt-1`,
          status: "confirmed",
          note:
            parsed.paymentMethod === "cod"
              ? "Order confirmed with Cash on Delivery."
              : "Payment verified in Razorpay Test Mode (preview adapter).",
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    // If live Razorpay keys are configured, create a real Razorpay order
    const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;
    if (parsed.paymentMethod === "razorpay" && rzpKey && rzpSecret) {
      const Razorpay = (await import("razorpay")).default;
      const client = new Razorpay({ key_id: rzpKey, key_secret: rzpSecret });
      const rzpOrder = await client.orders.create({
        amount: pricing.totalPaise,
        currency: "INR",
        receipt: orderNumber,
      });
      order.razorpayOrderId = rzpOrder.id;
      order.paymentStatus = "pending";
      order.status = "pending_payment";
      saveOrder(order);
      return NextResponse.json({
        mode: "razorpay_live_test",
        orderNumber,
        razorpayKeyId: rzpKey,
        razorpayOrderId: rzpOrder.id,
        amount: pricing.totalPaise,
      });
    }

    saveOrder(order);

    return NextResponse.json({
      mode: "preview",
      orderNumber: order.orderNumber,
      totalPaise: order.totalPaise,
      order,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid checkout request." },
      { status: 400 }
    );
  }
}
