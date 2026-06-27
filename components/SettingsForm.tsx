"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const THRESHOLD_OPTIONS = [90, 60, 30, 14, 7];

export default function SettingsForm({
  userId,
  email,
  initial,
}: {
  userId: string;
  email: string;
  initial: {
    full_name: string;
    nationality: string;
    nric_last4: string;
    email_alerts: boolean;
    push_alerts: boolean;
    alert_days_before: number[];
  };
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initial.full_name);
  const [nationality, setNationality] = useState(initial.nationality);
  const [nric, setNric] = useState(initial.nric_last4);
  const [emailAlerts, setEmailAlerts] = useState(initial.email_alerts);
  const [pushAlerts, setPushAlerts] = useState(initial.push_alerts);
  const [thresholds, setThresholds] = useState<number[]>(initial.alert_days_before);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  function toggleThreshold(days: number) {
    setThresholds((prev) =>
      prev.includes(days) ? prev.filter((d) => d !== days) : [...prev, days].sort((a, b) => b - a)
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.from("user_profiles").upsert({
      user_id: userId,
      email,
      full_name: fullName.trim() || null,
      nationality: nationality.trim() || null,
      nric_last4: nric.trim().slice(-4) || null,
      email_alerts: emailAlerts,
      push_alerts: pushAlerts,
      alert_days_before: thresholds.length ? thresholds : [30],
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }
    setStatus("saved");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-8">
      <section className="rounded-2xl border border-surface-line bg-surface-card p-6">
        <h2 className="text-sm font-semibold text-ink">About you</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Used to make Q&A answers more relevant. Nothing here is shared.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
              placeholder="Your name"
            />
          </Field>
          <Field label="Nationality">
            <input
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              className={inputClass}
              placeholder="e.g. Indian, Malaysian, British"
            />
          </Field>
          <Field label="NRIC / FIN last 4 (optional)">
            <input
              value={nric}
              onChange={(e) => setNric(e.target.value)}
              maxLength={4}
              className={inputClass}
              placeholder="123A"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-surface-line bg-surface-card p-6">
        <h2 className="text-sm font-semibold text-ink">Reminders</h2>
        <p className="mt-1 text-xs text-ink-muted">
          When should we nudge you before a pass expires? Changes apply to passes
          you add or edit after saving.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {THRESHOLD_OPTIONS.map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => toggleThreshold(days)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                thresholds.includes(days)
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-surface-line bg-surface-card text-ink-muted"
              }`}
            >
              {days} days
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          <Toggle
            label="Email reminders"
            checked={emailAlerts}
            onChange={() => setEmailAlerts((v) => !v)}
          />
          <Toggle
            label="In-app push reminders"
            checked={pushAlerts}
            onChange={() => setPushAlerts((v) => !v)}
          />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === "saving"}
          className="rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {status === "saving" ? "Saving..." : "Save settings"}
        </button>
        {status === "saved" && <span className="text-sm text-band-safe">Saved</span>}
        {status === "error" && <span className="text-sm text-band-urgent">{message}</span>}
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-lg border border-surface-line bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between">
      <span className="text-sm text-ink">{label}</span>
      <button
        type="button"
        onClick={onChange}
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-brand-500" : "bg-surface-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </label>
  );
}
