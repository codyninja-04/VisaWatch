import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ChecklistView from "@/components/checklists/ChecklistView";
import { passTypeLabel, type ChecklistItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ChecklistDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from("document_checklists")
    .select("*, pass:passes(id, pass_type, pass_holder_name)")
    .eq("id", params.id)
    .maybeSingle();

  if (!data) notFound();
  const row = data as any;

  const items = (row.checklist_items as unknown as ChecklistItem[]) ?? [];
  const pass = row.pass as
    | { id: string; pass_type: string; pass_holder_name: string }
    | null;

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <Link href="/checklists" className="text-sm text-ink-muted hover:text-brand-600">
        &larr; Back to checklists
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-ink">
        {row.title || "Document checklist"}
      </h1>
      {pass && (
        <p className="mt-1 text-sm text-ink-muted">
          For{" "}
          <Link href={`/passes/${pass.id}`} className="text-brand-600 hover:underline">
            {passTypeLabel(pass.pass_type)}, {pass.pass_holder_name}
          </Link>
        </p>
      )}

      <p className="mt-4 rounded-xl border border-band-warning/30 bg-band-warning/10 px-4 py-3 text-xs leading-relaxed text-ink">
        This checklist is a helpful starting point generated from MOM and ICA
        guidelines. Requirements can change and vary by case, always confirm the
        exact list on mom.gov.sg or ica.gov.sg before you submit.
      </p>

      <div className="mt-6">
        <ChecklistView checklistId={row.id} initialItems={items} />
      </div>
    </div>
  );
}
