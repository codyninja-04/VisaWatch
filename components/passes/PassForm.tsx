"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PassTypePicker from "./PassTypePicker";
import {
  PASS_STATUSES,
  RELATIONSHIPS,
  PASS_TYPES,
  type PassType,
  type PassStatus,
  type Relationship,
  type PassRow,
} from "@/lib/types";

// Shared by the "add pass" and "edit pass" flows. When `existing` is provided we
// PATCH that pass, otherwise we POST a new one.
export default function PassForm({ existing }: { existing?: PassRow }) {
  const router = useRouter();
  const editing = Boolean(existing);

  const [passType, setPassType] = useState<PassType | "">(
    (existing?.pass_type as PassType) ?? ""
  );
  const [holder, setHolder] = useState(existing?.pass_holder_name ?? "");
  const [relationship, setRelationship] = useState<Relationship>(
    (existing?.relationship as Relationship) ?? "self"
  );
  const [issueDate, setIssueDate] = useState(existing?.issue_date ?? "");
  const [expiryDate, setExpiryDate] = useState(existing?.expiry_date ?? "");
  const [status, setStatus] = useState<PassStatus>(
    (existing?.status as PassStatus) ?? "active"
  );
  const [employer, setEmployer] = useState(existing?.employer_name ?? "");
  const [passNumber, setPassNumber] = useState(existing?.pass_number ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isWork = passType ? PASS_TYPES[passType].isWork : false;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!passType) return setError("Pick the pass type.");
    if (!holder.trim()) return setError("Enter who holds this pass.");
    if (!expiryDate) return setError("The expiry date is required.");

    setSubmitting(true);

    const payload = {
      pass_type: passType,
      pass_holder_name: holder.trim(),
      relationship,
      issue_date: issueDate || null,
      expiry_date: expiryDate,
      status,
      employer_name: isWork ? employer.trim() || null : null,
      pass_number: passNumber.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      const res = await fetch(
        editing ? `/api/passes/${existing!.id}` : "/api/passes",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save the pass.");
        setSubmitting(false);
        return;
      }
      router.push(editing ? `/passes/${existing!.id}` : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Field label="Pass type">
        <PassTypePicker value={passType} onChange={setPassType} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pass holder">
          <input
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            placeholder="Full name as on the pass"
            className={inputClass}
          />
        </Field>
        <Field label="Relationship to you">
          <select
            value={relationship}
            onChange={(e) => setRelationship(e.target.value as Relationship)}
            className={inputClass}
          >
            {RELATIONSHIPS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Issue date (optional)">
          <input
            type="date"
            value={issueDate ?? ""}
            onChange={(e) => setIssueDate(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Expiry date">
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PassStatus)}
            className={inputClass}
          >
            {(Object.keys(PASS_STATUSES) as PassStatus[]).map((s) => (
              <option key={s} value={s}>
                {PASS_STATUSES[s].label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Pass number (optional)">
          <input
            value={passNumber ?? ""}
            onChange={(e) => setPassNumber(e.target.value)}
            placeholder="For your own reference"
            className={inputClass}
          />
        </Field>
      </div>

      {isWork && (
        <Field label="Employer (optional)">
          <input
            value={employer ?? ""}
            onChange={(e) => setEmployer(e.target.value)}
            placeholder="Company name"
            className={inputClass}
          />
        </Field>
      )}

      <Field label="Notes (optional)">
        <textarea
          value={notes ?? ""}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Anything you want to remember about this pass"
          className={inputClass}
        />
      </Field>

      {error && (
        <p className="rounded-md bg-band-urgent/10 px-3 py-2 text-sm text-band-urgent">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {submitting ? "Saving..." : editing ? "Save changes" : "Add pass"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-surface-line px-6 py-2.5 text-sm font-medium text-ink hover:border-brand-500"
        >
          Cancel
        </button>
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
