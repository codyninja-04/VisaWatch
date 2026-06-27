import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <h1 className="text-2xl font-semibold text-ink">Settings</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Signed in as <span className="text-ink">{user.email}</span>
      </p>

      <div className="mt-6">
        <SettingsForm
          userId={user.id}
          email={user.email ?? ""}
          initial={{
            full_name: profile?.full_name ?? "",
            nationality: profile?.nationality ?? "",
            nric_last4: profile?.nric_last4 ?? "",
            email_alerts: profile?.email_alerts ?? true,
            push_alerts: profile?.push_alerts ?? false,
            alert_days_before: profile?.alert_days_before ?? [90, 60, 30, 14, 7],
          }}
        />
      </div>
    </div>
  );
}
