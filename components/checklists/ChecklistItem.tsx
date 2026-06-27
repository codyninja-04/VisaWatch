"use client";

import type { ChecklistItem as Item } from "@/lib/types";

export default function ChecklistItem({
  item,
  onToggle,
}: {
  item: Item;
  onToggle: () => void;
}) {
  return (
    <li>
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-surface-line bg-surface-card p-4 hover:border-brand-500">
        <input
          type="checkbox"
          checked={item.completed}
          onChange={onToggle}
          className="mt-0.5 h-4 w-4 shrink-0 accent-brand-500"
        />
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-medium ${
                item.completed ? "text-ink-muted line-through" : "text-ink"
              }`}
            >
              {item.item}
            </span>
            {item.required ? (
              <span className="rounded-full bg-band-urgent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-band-urgent">
                Required
              </span>
            ) : (
              <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                If applicable
              </span>
            )}
          </span>
          {item.notes && (
            <span className="mt-1 block text-xs leading-relaxed text-ink-muted">
              {item.notes}
            </span>
          )}
        </span>
      </label>
    </li>
  );
}
