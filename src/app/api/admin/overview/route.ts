import { NextResponse } from "next/server";
import {
  getAllProducts,
  getCoupons,
  getLowStockVariants,
  getOrders,
  getReturnRequests,
  updateOrderStatus,
  updateReturnStatus,
} from "@/lib/data/repository";

export async function GET() {
  const orders = getOrders();
  const products = getAllProducts(true);
  const returns = getReturnRequests();
  const coupons = getCoupons();
  const lowStock = getLowStockVariants();
  const revenuePaise = orders.reduce((s, o) => s + o.totalPaise, 0);

  return NextResponse.json({
    metrics: {
      revenuePaise,
      orderCount: orders.length,
      productCount: products.length,
      lowStockCount: lowStock.length,
      returnCount: returns.length,
    },
    orders,
    products,
    returns,
    coupons,
    lowStock,
  });
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    if (body.kind === "order_status") {
      const updated = updateOrderStatus(
        body.orderNumber,
        body.status,
        body.note || `Order marked as ${body.status}`,
        body.trackingCarrier,
        body.trackingAwb
      );
      return NextResponse.json({ ok: true, order: updated });
    }
    if (body.kind === "return_status") {
      const updated = updateReturnStatus(body.id, body.status, body.adminNote);
      return NextResponse.json({ ok: true, returnRequest: updated });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to update" }, { status: 400 });
  }
}
