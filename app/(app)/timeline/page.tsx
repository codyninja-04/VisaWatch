import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  countdownLabel,
  formatDate,
  passTypeLabel,
  urgencyFor,
  BAND_META,
  type PassRow,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TimelinePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("passes")
    .select("*")
    .order("expiry_date", { ascending: true });

  const passes = (data ?? []) as PassRow[];

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <h1 className="text-2xl font-semibold text-ink">Timeline</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Every deadline in order, from the most urgent to the furthest out.
      </p>

      {passes.length ? (
        <ol className="mt-8 space-y-4 border-l border-surface-line pl-6">
          {passes.map((pass) => {
            const meta = BAND_META[urgencyFor(pass)];
            return (
              <li key={pass.id} className="relative">
                <span
                  className={`absolute -left-[31px] top-1.5 h-3 w-3 rounded-full ring-4 ring-surface ${meta.dot}`}
                />
                <Link
                  href={`/passes/${pass.id}`}
                  className="block rounded-xl border border-surface-line bg-surface-card p-4 hover:border-brand-500"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">
                      {passTypeLabel(pass.pass_type)}
                    </p>
                    <span className={`text-xs font-semibold ${meta.text}`}>
                      {countdownLabel(pass.expiry_date)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">
                    {pass.pass_holder_name} &middot; {formatDate(pass.expiry_date)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-8 rounded-2xl border border-surface-line bg-surface-card p-10 text-center">
          <p className="text-sm text-ink-muted">
            No deadlines to show yet.{" "}
            <Link href="/passes/new" className="text-brand-600 hover:underline">
              Add a pass
            </Link>{" "}
            to get started.
          </p>
        </div>
      )}
    </div>
  );
}
