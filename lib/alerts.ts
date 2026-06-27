// When a pass is saved, we precompute the dates we should email on, one row per
// threshold (90/60/30/14/7 days before expiry, or whatever the user chose).
// The daily cron then just looks for rows scheduled for today. Computing the
// schedule up front keeps the cron dumb and cheap.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

type AlertInsert = Database["public"]["Tables"]["deadline_alerts"]["Insert"];
type DB = SupabaseClient<Database>;

// Subtract `days` from an ISO date string, returning a new ISO date string.
function subtractDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().split("T")[0];
}

export function buildAlertRows(params: {
  passId: string;
  userId: string;
  expiryDate: string;
  thresholds: number[];
  emailAlerts: boolean;
  pushAlerts: boolean;
}): AlertInsert[] {
  const { passId, userId, expiryDate, thresholds, emailAlerts, pushAlerts } = params;
  const today = new Date().toISOString().split("T")[0];

  const alertType =
    emailAlerts && pushAlerts ? "both" : emailAlerts ? "email" : pushAlerts ? "push" : "email";

  return thresholds
    .map((days) => ({
      pass_id: passId,
      user_id: userId,
      scheduled_date: subtractDays(expiryDate, days),
      days_before: days,
      alert_type: alertType,
      // If a threshold already fell in the past when the pass was added, mark it
      // skipped so we never send a stale reminder for a date that has gone by.
      status: subtractDays(expiryDate, days) < today ? "skipped" : "pending",
    }))
    .filter((row) => row.scheduled_date <= expiryDate);
}

// Clears and rebuilds the alert schedule for one pass, reading the user's
// chosen thresholds and channels from their profile. Called whenever a pass is
// created or its expiry date changes.
export async function rescheduleAlertsFor(
  supabase: DB,
  passId: string,
  userId: string,
  expiryDate: string
): Promise<void> {
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("alert_days_before, email_alerts, push_alerts")
    .eq("user_id", userId)
    .maybeSingle();

  const thresholds =
    profile?.alert_days_before && profile.alert_days_before.length
      ? profile.alert_days_before
      : [90, 60, 30, 14, 7];

  await supabase.from("deadline_alerts").delete().eq("pass_id", passId);

  const rows = buildAlertRows({
    passId,
    userId,
    expiryDate,
    thresholds,
    emailAlerts: profile?.email_alerts ?? true,
    pushAlerts: profile?.push_alerts ?? false,
  });

  if (rows.length) {
    await supabase.from("deadline_alerts").insert(rows);
  }
}
