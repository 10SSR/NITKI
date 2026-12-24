import { NextResponse } from "next/server";
import { isValidIndianPincode } from "@/lib/utils";

const ZONE_MAP: Record<string, { region: string; min: number; max: number }> = {
  "1": { region: "Delhi NCR & North India", min: 3, max: 5 },
  "2": { region: "Uttar Pradesh & Uttarakhand", min: 4, max: 6 },
  "3": { region: "Gujarat & Rajasthan", min: 3, max: 5 },
  "4": { region: "Maharashtra, Goa & MP", min: 2, max: 4 },
  "5": { region: "Telangana, Andhra & Karnataka", min: 3, max: 5 },
  "6": { region: "Tamil Nadu & Kerala", min: 3, max: 6 },
  "7": { region: "East & North-East India", min: 4, max: 7 },
  "8": { region: "Bihar & Jharkhand", min: 4, max: 7 },
  "9": { region: "Army Postal Service", min: 7, max: 12 },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pincode = (searchParams.get("pincode") || "").trim();

  if (!isValidIndianPincode(pincode)) {
    return NextResponse.json(
      {
        serviceable: false,
        message: "Please enter a valid 6-digit Indian pincode.",
      },
      { status: 400 }
    );
  }

  const zone = ZONE_MAP[pincode[0]] || { region: "India", min: 4, max: 7 };
  return NextResponse.json({
    serviceable: true,
    pincode,
    region: zone.region,
    etaDaysMin: zone.min,
    etaDaysMax: zone.max,
    codAvailable: pincode[0] !== "9",
    message: `Estimated delivery to ${zone.region}: ${zone.min}–${zone.max} business days.`,
  });
}
