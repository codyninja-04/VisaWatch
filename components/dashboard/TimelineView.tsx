import Link from "next/link";
import {
  countdownLabel,
  formatDate,
  passTypeShort,
  urgencyFor,
  BAND_META,
  type PassRow,
} from "@/lib/types";

// Horizontal, scrollable strip of upcoming expiries in date order. A quick
// "what is coming and in what order" read without leaving the dashboard.
export default function TimelineView({ passes }: { passes: PassRow[] }) {
  const upcoming = [...passes]
    .filter((p) => p.status !== "cancelled" && p.status !== "expired")
    .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));

  if (!upcoming.length) {
    return (
      <p className="text-sm text-ink-muted">
        Nothing scheduled yet. Add a pass to see its deadline here.
      </p>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 scroll-quiet">
      {upcoming.map((pass) => {
        const meta = BAND_META[urgencyFor(pass)];
        return (
          <Link
            key={pass.id}
            href={`/passes/${pass.id}`}
            className={`w-44 shrink-0 rounded-xl border ${meta.border} ${meta.bg} p-4`}
          >
            <p className={`text-xs font-semibold ${meta.text}`}>
              {countdownLabel(pass.expiry_date)}
            </p>
            <p className="mt-2 text-sm font-medium text-ink">
              {passTypeShort(pass.pass_type)}
            </p>
            <p className="truncate text-xs text-ink-muted">{pass.pass_holder_name}</p>
            <p className="mt-2 text-xs text-ink-muted">{formatDate(pass.expiry_date)}</p>
          </Link>
        );
      })}
    </div>
  );
}
