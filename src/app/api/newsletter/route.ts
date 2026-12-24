import { NextResponse } from "next/server";
import { z } from "zod";
import { addNewsletterSubscriber } from "@/lib/data/repository";

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = schema.parse(body);
    addNewsletterSubscriber(email);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }
}
