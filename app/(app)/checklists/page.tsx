import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ChecklistCard from "@/components/checklists/ChecklistCard";
import { passTypeLabel, type ChecklistItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ChecklistsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("document_checklists")
    .select("*, pass:passes(pass_type, pass_holder_name)")
    .order("created_at", { ascending: false });

  // Embedded select widens the row type, so map over it loosely.
  const checklists = (data ?? []) as any[];

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="text-2xl font-semibold text-ink">Document checklists</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Tailored lists of what to prepare for each renewal or application.
      </p>

      {checklists.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {checklists.map((c) => {
            const pass = (c as any).pass as { pass_type: string; pass_holder_name: string } | null;
            return (
              <ChecklistCard
                key={c.id}
                id={c.id}
                title={c.title || "Document checklist"}
                items={(c.checklist_items as unknown as ChecklistItem[]) ?? []}
                isComplete={c.is_complete}
                passLabel={
                  pass ? `${passTypeLabel(pass.pass_type)} for ${pass.pass_holder_name}` : undefined
                }
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-10 text-center">
          <p className="text-sm text-ink-muted">
            No checklists yet. Open a work pass and generate one to see exactly
            what documents you need.
          </p>
          <Link
            href="/passes"
            className="mt-4 inline-block rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            Go to passes
          </Link>
        </div>
      )}
    </div>
  );
}
