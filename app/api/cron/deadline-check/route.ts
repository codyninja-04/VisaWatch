import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { sendDeadlineEmail } from "@/lib/notifications/send-deadline-alert";
import { daysUntil } from "@/lib/types";
import type { PassRow } from "@/lib/types";

export const runtime = "nodejs";

// Runs daily (Vercel Cron). Finds every alert scheduled for today, emails the
// holder, and marks the alert sent. Uses the service client because it reads
// across all users and RLS would otherwise hide their rows.
export async function GET(request: Request) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const today = new Date().toISOString().split("T")[0];
  const supabase = createServiceClient();

  const { data: alerts, error } = await supabase
    .from("deadline_alerts")
    .select("*, pass:passes(*), profile:user_profiles(*)")
    .eq("scheduled_date", today)
    .eq("status", "pending");

  if (error) {
    console.error("Cron query failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  let skipped = 0;

  // The embedded select widens the row type, so treat each alert loosely and
  // pull the joined pass/profile out by hand.
  for (const alert of (alerts ?? []) as any[]) {
    const pass = alert.pass as PassRow | null;
    const profile = alert.profile as { email: string | null; email_alerts: boolean } | null;

    // No pass, no email address, or alerts turned off, nothing to send.
    if (!pass || !profile?.email || profile.email_alerts === false) {
      await supabase.from("deadline_alerts").update({ status: "skipped" }).eq("id", alert.id);
      skipped++;
      continue;
    }

    const remaining = daysUntil(pass.expiry_date);

    try {
      await sendDeadlineEmail({
        to: profile.email,
        pass,
        daysUntil: remaining,
        daysBefore: alert.days_before,
      });
      await supabase
        .from("deadline_alerts")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", alert.id);
      sent++;
    } catch (err) {
      // Leave it pending so a later run can retry once email is configured.
      console.error(`Failed to send alert ${alert.id}:`, err);
    }
  }

  return NextResponse.json({ ok: true, date: today, sent, skipped });
}
