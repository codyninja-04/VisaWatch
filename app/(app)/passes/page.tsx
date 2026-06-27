import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PassCard from "@/components/dashboard/PassCard";
import type { PassRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PassesPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("passes")
    .select("*")
    .order("expiry_date", { ascending: true });

  const passes = (data ?? []) as PassRow[];

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Your passes</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Everything you are tracking, soonest to expire first.
          </p>
        </div>
        <Link
          href="/passes/new"
          className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
        >
          Add a pass
        </Link>
      </div>

      {passes.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {passes.map((pass) => (
            <PassCard key={pass.id} pass={pass} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-10 text-center">
          <p className="text-sm text-ink-muted">
            No passes yet. Add your first one to start the countdown.
          </p>
          <Link
            href="/passes/new"
            className="mt-4 inline-block rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            Add a pass
          </Link>
        </div>
      )}
    </div>
  );
}
