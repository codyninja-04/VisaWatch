import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PassForm from "@/components/passes/PassForm";
import PassStatusBadge from "@/components/passes/PassStatusBadge";
import DeletePassButton from "@/components/passes/DeletePassButton";
import DeadlineCountdown from "@/components/dashboard/DeadlineCountdown";
import GenerateChecklistButton from "@/components/checklists/GenerateChecklistButton";
import {
  formatDate,
  passTypeLabel,
  PASS_TYPES,
  type PassRow,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PassDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { edit?: string };
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from("passes")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!data) notFound();
  const pass = data as PassRow;
  const editing = searchParams.edit === "1";

  // Any checklists already generated for this pass.
  const { data: checklists } = await supabase
    .from("document_checklists")
    .select("id, title, is_complete, created_at")
    .eq("pass_id", pass.id)
    .order("created_at", { ascending: false });

  if (editing) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-8">
        <Link
          href={`/passes/${pass.id}`}
          className="text-sm text-ink-muted hover:text-brand-600"
        >
          &larr; Back to pass
        </Link>
        <h1 className="mt-3 text-2xl font-semibold text-ink">Edit pass</h1>
        <div className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-6">
          <PassForm existing={pass} />
        </div>
      </div>
    );
  }

  const isWork = PASS_TYPES[pass.pass_type as keyof typeof PASS_TYPES]?.isWork;

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <Link href="/passes" className="text-sm text-ink-muted hover:text-brand-600">
        &larr; Back to passes
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">
            {passTypeLabel(pass.pass_type)}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {pass.relationship && pass.relationship !== "self"
              ? `${pass.pass_holder_name} (${pass.relationship})`
              : pass.pass_holder_name}
          </p>
        </div>
        <Link
          href={`/passes/${pass.id}?edit=1`}
          className="rounded-lg border border-surface-line px-4 py-2 text-sm font-medium text-ink hover:border-brand-500"
        >
          Edit
        </Link>
      </div>

      <section className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <DeadlineCountdown pass={pass} />
            <p className="mt-1 text-sm text-ink-muted">
              Expires {formatDate(pass.expiry_date)}
            </p>
          </div>
          <PassStatusBadge status={pass.status} />
        </div>
        {isWork && (
          <div className="mt-5 border-t border-surface-line pt-5">
            <GenerateChecklistButton passId={pass.id} />
          </div>
        )}
      </section>

      <section className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-surface-line bg-surface-line sm:grid-cols-2">
        <Detail label="Issue date" value={formatDate(pass.issue_date)} />
        <Detail label="Expiry date" value={formatDate(pass.expiry_date)} />
        <Detail label="Pass number" value={pass.pass_number || "Not set"} />
        <Detail label="Employer" value={pass.employer_name || "Not set"} />
        <Detail label="Renewal submitted" value={formatDate(pass.renewal_submitted_at)} />
        <Detail label="Renewal approved" value={formatDate(pass.renewal_approved_at)} />
      </section>

      {pass.notes && (
        <section className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-6">
          <p className="text-sm font-medium text-ink">Notes</p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{pass.notes}</p>
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-6">
        <p className="text-sm font-medium text-ink">Checklists for this pass</p>
        {checklists && checklists.length ? (
          <ul className="mt-3 space-y-2">
            {checklists.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/checklists/${c.id}`}
                  className="flex items-center justify-between rounded-lg border border-surface-line px-3 py-2 text-sm hover:border-brand-500"
                >
                  <span className="text-ink">{c.title || "Document checklist"}</span>
                  <span className="text-xs text-ink-muted">
                    {c.is_complete ? "Complete" : "In progress"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            No checklists yet.{" "}
            {isWork
              ? "Generate one above to see exactly what to prepare."
              : "Checklist generation is available for work passes."}
          </p>
        )}
      </section>

      <div className="mt-8">
        <DeletePassButton passId={pass.id} />
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-card px-5 py-4">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-1 text-sm text-ink">{value}</p>
    </div>
  );
}
