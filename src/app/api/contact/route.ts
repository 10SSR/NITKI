import { NextResponse } from "next/server";
import { z } from "zod";
import { addContactMessage } from "@/lib/data/repository";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(2),
  message: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);
    addContactMessage(parsed);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Please complete all required fields." },
      { status: 400 }
    );
  }
}
