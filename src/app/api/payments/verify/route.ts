import crypto from "crypto";
import { NextResponse } from "next/server";
import { getOrderByNumber, updateOrderStatus } from "@/lib/data/repository";

export async function POST(req: Request) {
  try {
    const {
      orderNumber,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await req.json();

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: "Razorpay secret not configured." }, { status: 500 });
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    const order = getOrderByNumber(orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    updateOrderStatus(orderNumber, "confirmed", "Razorpay payment signature verified.");
    return NextResponse.json({ ok: true, orderNumber });
  } catch {
    return NextResponse.json({ error: "Verification failed." }, { status: 400 });
  }
}
