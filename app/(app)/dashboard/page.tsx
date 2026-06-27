import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PassCard from "@/components/dashboard/PassCard";
import TimelineView from "@/components/dashboard/TimelineView";
import DeadlineCountdown from "@/components/dashboard/DeadlineCountdown";
import GenerateChecklistButton from "@/components/checklists/GenerateChecklistButton";
import {
  formatDate,
  passTypeLabel,
  urgencyFor,
  BAND_META,
  PASS_TYPES,
  type PassRow,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: passesData } = await supabase
    .from("passes")
    .select("*")
    .order("expiry_date", { ascending: true });

  const passes = (passesData ?? []) as PassRow[];

  // Most urgent active pass = the soonest expiry that has not lapsed.
  const next = passes.find((p) => p.status !== "cancelled" && p.status !== "expired");

  if (!passes.length) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-16">
        <div className="rounded-2xl border border-surface-line bg-surface-card p-10 text-center">
          <h1 className="text-2xl font-semibold text-ink">Let us track your first pass</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
            Add your Employment Pass, S Pass, a dependant pass, anything with an
            expiry date. We will count down the days and remind you before it runs
            out.
          </p>
          <Link
            href="/passes/new"
            className="mt-6 inline-block rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600"
          >
            Add a pass
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
        <Link
          href="/passes/new"
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Add a pass
        </Link>
      </div>

      {next && (
        <section
          className={`mt-6 rounded-2xl border ${BAND_META[urgencyFor(next)].border} bg-surface-card p-6`}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
            Next deadline
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <DeadlineCountdown pass={next} />
              <p className="mt-1 text-base font-medium text-ink">
                {passTypeLabel(next.pass_type)}
                {next.relationship && next.relationship !== "self"
                  ? ` for ${next.pass_holder_name}`
                  : ""}
              </p>
              <p className="text-sm text-ink-muted">
                Expiry date: {formatDate(next.expiry_date)}
              </p>
            </div>
            {PASS_TYPES[next.pass_type as keyof typeof PASS_TYPES]?.isWork && (
              <GenerateChecklistButton passId={next.id} />
            )}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-ink-muted">Upcoming timeline</h2>
        <div className="mt-3">
          <TimelineView passes={passes} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-ink-muted">
          All tracked passes ({passes.length})
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {passes.map((pass) => (
            <PassCard key={pass.id} pass={pass} />
          ))}
        </div>
      </section>
    </div>
  );
}
