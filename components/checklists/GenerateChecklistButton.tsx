"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GenerateChecklistButton({
  passId,
  label = "Generate renewal checklist",
  variant = "primary",
}: {
  passId: string;
  label?: string;
  variant?: "primary" | "subtle";
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState("");

  async function generate() {
    setStatus("working");
    setMessage("");
    try {
      const res = await fetch("/api/checklist/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not generate the checklist.");
        return;
      }
      router.push(`/checklists/${data.id}`);
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  const base =
    variant === "primary"
      ? "bg-brand-500 text-white hover:bg-brand-600"
      : "border border-surface-line text-ink hover:border-brand-500";

  return (
    <div>
      <button
        onClick={generate}
        disabled={status === "working"}
        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60 ${base}`}
      >
        {status === "working" ? "Building checklist..." : label}
      </button>
      {status === "error" && (
        <p className="mt-2 text-sm text-band-urgent">{message}</p>
      )}
    </div>
  );
}
