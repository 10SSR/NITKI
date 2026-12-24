import { NextResponse } from "next/server";
import { filterProducts } from "@/lib/data/repository";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const products = filterProducts({ q });
  return NextResponse.json({ products: products.slice(0, 8) });
}
