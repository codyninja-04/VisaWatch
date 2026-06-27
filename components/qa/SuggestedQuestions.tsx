"use client";

export const SUGGESTED = [
  "What documents do I need to renew my EP?",
  "Can my Dependant's Pass holder work in Singapore?",
  "What happens if my pass expires before renewal is approved?",
  "What is COMPASS and how does it affect my application?",
];

export default function SuggestedQuestions({
  onPick,
  disabled,
}: {
  onPick: (q: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTED.map((q) => (
        <button
          key={q}
          type="button"
          disabled={disabled}
          onClick={() => onPick(q)}
          className="rounded-full border border-surface-line bg-surface-card px-3 py-1.5 text-left text-xs font-medium text-ink-muted hover:border-brand-500 hover:text-brand-600 disabled:opacity-50"
        >
          {q}
        </button>
      ))}
    </div>
  );
}
