"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import ChecklistItem from "./ChecklistItem";
import type { ChecklistItem as Item } from "@/lib/types";
import type { Json } from "@/lib/supabase/types";

// Owns the checked state for one checklist and persists each change straight to
// Supabase (RLS scopes it to the owner). Optimistic: the tick flips instantly,
// the save happens in the background.
export default function ChecklistView({
  checklistId,
  initialItems,
}: {
  checklistId: string;
  initialItems: Item[];
}) {
  const [items, setItems] = useState<Item[]>(initialItems);
  const [saving, setSaving] = useState(false);

  const doneCount = useMemo(() => items.filter((i) => i.completed).length, [items]);
  const requiredLeft = useMemo(
    () => items.filter((i) => i.required && !i.completed).length,
    [items]
  );

  async function toggle(index: number) {
    const updated = items.map((it, i) =>
      i === index ? { ...it, completed: !it.completed } : it
    );
    setItems(updated);
    setSaving(true);

    const isComplete = updated.every((i) => !i.required || i.completed);
    const supabase = createClient();
    await supabase
      .from("document_checklists")
      .update({
        checklist_items: updated as unknown as Json,
        is_complete: isComplete,
      })
      .eq("id", checklistId);
    setSaving(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between rounded-xl border border-surface-line bg-surface-card px-4 py-3">
        <p className="text-sm text-ink-muted">
          {doneCount} of {items.length} done
          {requiredLeft > 0 && (
            <span className="text-ink">
              {" "}
              &middot; {requiredLeft} required item{requiredLeft === 1 ? "" : "s"} left
            </span>
          )}
        </p>
        <span className="text-xs text-ink-muted">{saving ? "Saving..." : "Saved"}</span>
      </div>

      <ul className="mt-4 space-y-3">
        {items.map((item, i) => (
          <ChecklistItem key={i} item={item} onToggle={() => toggle(i)} />
        ))}
      </ul>
    </div>
  );
}
