"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeletePassButton({ passId }: { passId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);

  async function remove() {
    setWorking(true);
    const res = await fetch(`/api/passes/${passId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/passes");
      router.refresh();
    } else {
      setWorking(false);
      setConfirming(false);
    }
  }

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="text-sm font-medium text-band-urgent hover:underline"
      >
        Delete pass
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-ink-muted">Delete this pass and its reminders?</span>
      <button
        onClick={remove}
        disabled={working}
        className="rounded-md bg-band-urgent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
      >
        {working ? "Deleting..." : "Yes, delete"}
      </button>
      <button
        onClick={() => setConfirming(false)}
        className="text-xs font-medium text-ink-muted hover:text-ink"
      >
        Keep it
      </button>
    </div>
  );
}
