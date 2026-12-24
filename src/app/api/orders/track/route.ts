import { NextResponse } from "next/server";
import { getOrderByNumber } from "@/lib/data/repository";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber") || "";
  const contact = (searchParams.get("contact") || "").trim().toLowerCase();

  if (!orderNumber.trim()) {
    return NextResponse.json({ error: "Order number required." }, { status: 400 });
  }
  const order = getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "No order found with that number." }, { status: 404 });
  }
  if (
    contact &&
    order.guestEmail.toLowerCase() !== contact &&
    !order.guestPhone.replace(/\D/g, "").endsWith(contact.replace(/\D/g, ""))
  ) {
    return NextResponse.json(
      { error: "Contact email/phone does not match this order." },
      { status: 403 }
    );
  }
  return NextResponse.json({ order });
}
