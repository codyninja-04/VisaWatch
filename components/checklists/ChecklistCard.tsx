import Link from "next/link";
import type { ChecklistItem } from "@/lib/types";

export default function ChecklistCard({
  id,
  title,
  items,
  isComplete,
  passLabel,
}: {
  id: string;
  title: string;
  items: ChecklistItem[];
  isComplete: boolean;
  passLabel?: string;
}) {
  const done = items.filter((i) => i.completed).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <Link
      href={`/checklists/${id}`}
      className="block rounded-2xl border border-surface-line bg-surface-card p-5 hover:border-brand-500"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{title}</p>
        {isComplete && (
          <span className="rounded-full bg-band-safe/10 px-2 py-0.5 text-xs font-medium text-band-safe">
            Complete
          </span>
        )}
      </div>
      {passLabel && <p className="mt-0.5 text-xs text-ink-muted">{passLabel}</p>}

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface">
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {done} of {items.length} items done
      </p>
    </Link>
  );
}
