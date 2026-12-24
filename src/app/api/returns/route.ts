import { NextResponse } from "next/server";
import { z } from "zod";
import { createReturnRequest, getOrderByNumber } from "@/lib/data/repository";

const schema = z.object({
  orderNumber: z.string().min(3),
  customerEmail: z.string().email(),
  itemName: z.string().min(2),
  sku: z.string().min(1),
  type: z.enum(["return", "exchange"]),
  reason: z.string().min(4),
  requestedSize: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);
    const order = getOrderByNumber(parsed.orderNumber);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    const record = createReturnRequest({
      orderNumber: parsed.orderNumber,
      customerEmail: parsed.customerEmail,
      itemName: parsed.itemName,
      sku: parsed.sku,
      type: parsed.type,
      reason: parsed.reason,
      requestedSize: (parsed.requestedSize as never) || null,
    });
    return NextResponse.json({ ok: true, returnRequest: record });
  } catch {
    return NextResponse.json({ error: "Invalid return request." }, { status: 400 });
  }
}
