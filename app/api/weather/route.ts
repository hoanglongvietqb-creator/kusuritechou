import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { getProfile } from "@/lib/profile-store";
import { getWeather } from "@/lib/weather-service";

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  const { prefecture } = await getProfile(authResult.userId);
  return NextResponse.json({ weather: await getWeather(prefecture) });
}
