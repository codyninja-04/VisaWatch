import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppNav from "@/components/AppNav";
import UrgencyBanner from "@/components/dashboard/UrgencyBanner";
import { urgencyFor, type PassRow } from "@/lib/types";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Find the single most urgent pass so the banner can warn on every page.
  const { data: passes } = await supabase
    .from("passes")
    .select("*")
    .order("expiry_date", { ascending: true });

  const urgentPass = (passes ?? []).find(
    (p: PassRow) => urgencyFor(p) === "urgent"
  );

  return (
    <div className="flex min-h-screen flex-col">
      <AppNav email={user.email ?? ""} />
      {urgentPass && <UrgencyBanner pass={urgentPass} />}
      <main className="flex-1">{children}</main>
      <footer className="border-t border-surface-line bg-surface-card">
        <div className="mx-auto max-w-5xl px-5 py-6 text-xs leading-relaxed text-ink-muted">
          VisaWatch provides immigration information for general guidance only. It
          is not a licensed immigration advisory service and does not constitute
          legal or immigration advice. Always verify current requirements on
          mom.gov.sg, ica.gov.sg, or consult a licensed Singapore immigration
          professional.
        </div>
      </footer>
    </div>
  );
}
