import { daysUntil, urgencyFor, BAND_META, type PassRow } from "@/lib/types";

// The big number. On a pass card this is deliberately the largest thing,
// because the days left is the only figure that really matters at a glance.
export default function DeadlineCountdown({
  pass,
  size = "lg",
}: {
  pass: PassRow;
  size?: "lg" | "sm";
}) {
  const days = daysUntil(pass.expiry_date);
  const band = urgencyFor(pass);
  const meta = BAND_META[band];

  const expired = days < 0;
  const number = expired ? Math.abs(days) : days;
  const numberClass = size === "lg" ? "text-5xl" : "text-3xl";

  return (
    <div className="flex items-baseline gap-2">
      <span className={`font-semibold tabular-nums ${numberClass} ${meta.text}`}>
        {number}
      </span>
      <span className="text-sm text-ink-muted">
        {expired ? "days overdue" : days === 1 ? "day left" : "days left"}
      </span>
    </div>
  );
}
