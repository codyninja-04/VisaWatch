import Link from "next/link";
import PassForm from "@/components/passes/PassForm";

export default function NewPassPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <Link href="/passes" className="text-sm text-ink-muted hover:text-brand-600">
        &larr; Back to passes
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-ink">Add a pass</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Just the type and the expiry date are required. The rest helps us tailor
        reminders and checklists.
      </p>
      <div className="mt-6 rounded-2xl border border-surface-line bg-surface-card p-6">
        <PassForm />
      </div>
    </div>
  );
}
