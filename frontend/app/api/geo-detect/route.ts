import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const forwarded = req.headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || "Auto-Detected";
  const cityHeader = req.headers.get("x-vercel-ip-city");
  const regionHeader = req.headers.get("x-vercel-ip-country-region");

  const city = cityHeader ? decodeURIComponent(cityHeader) : "Visakhapatnam";
  const state = regionHeader === "AP" || !regionHeader ? "Andhra Pradesh" : decodeURIComponent(regionHeader);

  return NextResponse.json({
    ip,
    city,
    state,
    location_label: `${city}, ${state}, India`,
    source: cityHeader ? "IP Geolocation" : "Default Regional Sensor",
  });
}
