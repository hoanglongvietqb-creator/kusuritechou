import { NextResponse } from "next/server";
import { processGarbageReminders } from "@/lib/garbage-reminders";
import { processMedicationReminders } from "@/lib/med-reminders";
import { processDeadlineReminders } from "@/lib/reminder-push";
import { processStockReminders } from "@/lib/stock-reminders";
import { processTripReminders } from "@/lib/trip-reminders";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await processMedicationReminders();
    const stock = await processStockReminders();
    // Last and on its own: a problem here must not look like missed medicine.
    const trips = await processTripReminders().catch((e) => {
      console.error("cron/trips", e);
      return { tripsSent: 0 };
    });
    const garbage = await processGarbageReminders().catch((e) => {
      console.error("cron/garbage", e);
      return { garbageSent: 0 };
    });
    const deadlines = await processDeadlineReminders().catch((e) => {
      console.error("cron/deadlines", e);
      return { deadlinesSent: 0 };
    });
    return NextResponse.json({ ok: true, ...result, ...stock, ...trips, ...garbage, ...deadlines });
  } catch (e) {
    console.error("cron/med-reminders", e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  return GET(req);
}
