import { PASS_STATUSES, type PassStatus } from "@/lib/types";

const TONE: Record<PassStatus, string> = {
  active: "bg-band-safe/10 text-band-safe",
  pending_renewal: "bg-brand-50 text-brand-700",
  expired: "bg-band-expired/10 text-band-expired",
  cancelled: "bg-band-expired/10 text-band-expired",
  in_principle: "bg-band-warning/10 text-band-warning",
};

export default function PassStatusBadge({ status }: { status: string }) {
  const known = (status in PASS_STATUSES ? status : "active") as PassStatus;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[known]}`}
    >
      {PASS_STATUSES[known].label}
    </span>
  );
}
