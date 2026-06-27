import Link from "next/link";
import { countdownLabel, formatDate, passTypeLabel, type PassRow } from "@/lib/types";

// Non-dismissible. When something expires in under 30 days it sits at the top of
// every app page, because that is the one thing the user must not forget.
export default function UrgencyBanner({ pass }: { pass: PassRow }) {
  const who =
    pass.relationship && pass.relationship !== "self"
      ? `${pass.pass_holder_name}'s ${passTypeLabel(pass.pass_type)}`
      : `Your ${passTypeLabel(pass.pass_type)}`;

  return (
    <div className="border-b border-band-urgent/30 bg-band-urgent/10">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <p className="text-sm font-medium text-band-urgent">
          {who} {countdownLabel(pass.expiry_date).toLowerCase()}
          <span className="font-normal text-ink-muted">
            {" "}
            ({formatDate(pass.expiry_date)})
          </span>
        </p>
        <Link
          href={`/passes/${pass.id}`}
          className="rounded-md bg-band-urgent px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
        >
          Sort it out
        </Link>
      </div>
    </div>
  );
}
