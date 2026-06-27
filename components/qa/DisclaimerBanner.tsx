// Non-dismissible by design. Anyone reading these answers needs the reminder
// that this is guidance, not a determination, every single time.
export default function DisclaimerBanner() {
  return (
    <div className="rounded-xl border border-band-warning/30 bg-band-warning/10 px-4 py-3 text-sm text-ink">
      Answers are based on official MOM and ICA guidelines and may not reflect the
      latest changes. For legal advice or your specific case, consult a licensed
      Singapore immigration professional.
    </div>
  );
}
