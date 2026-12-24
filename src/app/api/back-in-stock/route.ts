import { NextResponse } from "next/server";
import { z } from "zod";
import { addStockAlert } from "@/lib/data/repository";

const schema = z.object({
  variantId: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { variantId, email, phone } = schema.parse(body);
    addStockAlert(variantId, email, phone);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
