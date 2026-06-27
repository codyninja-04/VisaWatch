import QAChat from "@/components/qa/QAChat";

export default function QAPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <h1 className="text-2xl font-semibold text-ink">Ask about Singapore immigration</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Plain-English answers grounded in MOM and ICA guidelines. No googling
        through government PDFs at midnight.
      </p>
      <div className="mt-6">
        <QAChat />
      </div>
    </div>
  );
}
