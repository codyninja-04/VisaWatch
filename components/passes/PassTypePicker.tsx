"use client";

import { PASS_TYPES, type PassType } from "@/lib/types";

const WORK_TYPES = Object.entries(PASS_TYPES).filter(([, v]) => v.isWork) as [
  PassType,
  (typeof PASS_TYPES)[PassType]
][];
const OTHER_TYPES = Object.entries(PASS_TYPES).filter(([, v]) => !v.isWork) as [
  PassType,
  (typeof PASS_TYPES)[PassType]
][];

export default function PassTypePicker({
  value,
  onChange,
}: {
  value: PassType | "";
  onChange: (v: PassType) => void;
}) {
  return (
    <div className="space-y-4">
      <Group title="Work passes" entries={WORK_TYPES} value={value} onChange={onChange} />
      <Group title="Family and other passes" entries={OTHER_TYPES} value={value} onChange={onChange} />
      {value && (
        <p className="rounded-lg bg-surface px-3 py-2 text-xs leading-relaxed text-ink-muted">
          {PASS_TYPES[value].helper}
        </p>
      )}
    </div>
  );
}

function Group({
  title,
  entries,
  value,
  onChange,
}: {
  title: string;
  entries: [PassType, (typeof PASS_TYPES)[PassType]][];
  value: PassType | "";
  onChange: (v: PassType) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-muted">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {entries.map(([key, meta]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              value === key
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-surface-line bg-surface-card text-ink hover:border-brand-500"
            }`}
          >
            {meta.short}
          </button>
        ))}
      </div>
    </div>
  );
}
