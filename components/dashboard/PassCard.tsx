import Link from "next/link";
import {
  formatDate,
  passTypeLabel,
  urgencyFor,
  BAND_META,
  type PassRow,
} from "@/lib/types";
import DeadlineCountdown from "./DeadlineCountdown";
import PassStatusBadge from "@/components/passes/PassStatusBadge";

export default function PassCard({ pass }: { pass: PassRow }) {
  const band = urgencyFor(pass);
  const meta = BAND_META[band];

  return (
    <Link
      href={`/passes/${pass.id}`}
      className={`group block rounded-2xl border ${meta.border} bg-surface-card p-5 transition hover:shadow-sm`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {passTypeLabel(pass.pass_type)}
          </p>
          <p className="mt-0.5 truncate text-sm text-ink-muted">
            {pass.relationship && pass.relationship !== "self"
              ? `${pass.pass_holder_name} (${pass.relationship})`
              : pass.pass_holder_name}
          </p>
        </div>
        <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot}`} />
      </div>

      <div className="mt-4">
        <DeadlineCountdown pass={pass} />
        <p className="mt-1 text-sm text-ink-muted">
          Expires {formatDate(pass.expiry_date)}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <PassStatusBadge status={pass.status} />
        <span className="text-xs font-medium text-ink-muted group-hover:text-brand-600">
          View details
        </span>
      </div>
    </Link>
  );
}
