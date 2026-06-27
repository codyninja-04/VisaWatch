// Domain types and the small bit of shared logic the whole app agrees on:
// what a pass is, how urgent its expiry is, and how each pass type reads in
// plain English. Keeping this in one place means the dashboard, the forms, the
// emails, and the cron all band urgency exactly the same way.

import type { Database } from "./supabase/types";

export type PassRow = Database["public"]["Tables"]["passes"]["Row"];
export type ProfileRow = Database["public"]["Tables"]["user_profiles"]["Row"];

export type PassType =
  | "employment_pass"
  | "s_pass"
  | "work_permit"
  | "personalised_ep"
  | "entre_pass"
  | "tech_pass"
  | "one_pass"
  | "dependant_pass"
  | "long_term_visit_pass"
  | "student_pass"
  | "social_visit_pass"
  | "in_principle_approval";

export type PassStatus =
  | "active"
  | "pending_renewal"
  | "expired"
  | "cancelled"
  | "in_principle";

export type Relationship = "self" | "spouse" | "child" | "parent" | "other";

export type UrgencyBand = "safe" | "warning" | "urgent" | "expired";

export interface ChecklistItem {
  item: string;
  required: boolean;
  completed: boolean;
  notes?: string;
}

export interface QAMessage {
  role: "user" | "assistant";
  content: string;
}

// Plain-English metadata for each pass type. The helper text is shown under the
// pass-type picker so someone who is not sure what they hold can recognise it.
export const PASS_TYPES: Record<
  PassType,
  { label: string; short: string; helper: string; isWork: boolean }
> = {
  employment_pass: {
    label: "Employment Pass (EP)",
    short: "EP",
    helper: "For professionals, managers, and executives earning at least the EP qualifying salary.",
    isWork: true,
  },
  s_pass: {
    label: "S Pass",
    short: "S Pass",
    helper: "For mid-skilled staff who meet the S Pass salary and points criteria.",
    isWork: true,
  },
  work_permit: {
    label: "Work Permit",
    short: "WP",
    helper: "For semi-skilled workers in sectors like construction, manufacturing, and services.",
    isWork: true,
  },
  personalised_ep: {
    label: "Personalised Employment Pass (PEP)",
    short: "PEP",
    helper: "A more flexible EP tied to you rather than a single employer. It cannot be renewed.",
    isWork: true,
  },
  entre_pass: {
    label: "EntrePass",
    short: "EntrePass",
    helper: "For eligible foreign entrepreneurs starting and running a business in Singapore.",
    isWork: true,
  },
  tech_pass: {
    label: "Tech.Pass",
    short: "Tech.Pass",
    helper: "For established tech founders, leaders, and experts under the Tech.Pass scheme.",
    isWork: true,
  },
  one_pass: {
    label: "Overseas Networks & Expertise Pass (ONE Pass)",
    short: "ONE Pass",
    helper: "A five-year pass for top talent across business, arts, science, and sports.",
    isWork: true,
  },
  dependant_pass: {
    label: "Dependant's Pass (DP)",
    short: "DP",
    helper: "For the spouse and children of eligible EP, S Pass, or other pass holders.",
    isWork: false,
  },
  long_term_visit_pass: {
    label: "Long Term Visit Pass (LTVP)",
    short: "LTVP",
    helper: "For common-law spouses, certain parents, and others who do not qualify for a DP.",
    isWork: false,
  },
  student_pass: {
    label: "Student's Pass",
    short: "Student",
    helper: "For full-time students enrolled at an approved Singapore institution.",
    isWork: false,
  },
  social_visit_pass: {
    label: "Social Visit Pass",
    short: "Visit",
    helper: "A short-term visit pass, usually issued on entry for tourism or family visits.",
    isWork: false,
  },
  in_principle_approval: {
    label: "In-Principle Approval (IPA)",
    short: "IPA",
    helper: "The approval letter you get before the actual pass is issued. It has its own validity.",
    isWork: false,
  },
};

export const PASS_STATUSES: Record<PassStatus, { label: string }> = {
  active: { label: "Active" },
  pending_renewal: { label: "Renewal in progress" },
  expired: { label: "Expired" },
  cancelled: { label: "Cancelled" },
  in_principle: { label: "In-principle" },
};

export const RELATIONSHIPS: { value: Relationship; label: string }[] = [
  { value: "self", label: "Myself" },
  { value: "spouse", label: "Spouse" },
  { value: "child", label: "Child" },
  { value: "parent", label: "Parent" },
  { value: "other", label: "Someone else" },
];

export function passTypeLabel(type: string): string {
  return (PASS_TYPES as Record<string, { label: string }>)[type]?.label ?? type;
}

export function passTypeShort(type: string): string {
  return (PASS_TYPES as Record<string, { short: string }>)[type]?.short ?? type;
}

// Whole-day difference between today and an expiry date, in the local timezone.
// Negative means the date is already in the past.
export function daysUntil(expiry: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = expiry.split("-").map(Number);
  const target = new Date(y, (m ?? 1) - 1, d ?? 1);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

// The single most important judgement in the app: how worried should you be
// about this pass right now. green 90+, amber 30 to 90, red under 30.
export function urgencyFor(pass: { expiry_date: string; status: string }, now?: Date): UrgencyBand {
  if (pass.status === "expired" || pass.status === "cancelled") return "expired";
  const days = daysUntil(pass.expiry_date, now);
  if (days < 0) return "expired";
  if (days < 30) return "urgent";
  if (days < 90) return "warning";
  return "safe";
}

export const BAND_META: Record<
  UrgencyBand,
  { label: string; text: string; bg: string; border: string; dot: string }
> = {
  safe: {
    label: "On track",
    text: "text-band-safe",
    bg: "bg-band-safe/10",
    border: "border-band-safe/30",
    dot: "bg-band-safe",
  },
  warning: {
    label: "Coming up",
    text: "text-band-warning",
    bg: "bg-band-warning/10",
    border: "border-band-warning/30",
    dot: "bg-band-warning",
  },
  urgent: {
    label: "Act now",
    text: "text-band-urgent",
    bg: "bg-band-urgent/10",
    border: "border-band-urgent/40",
    dot: "bg-band-urgent",
  },
  expired: {
    label: "Expired",
    text: "text-band-expired",
    bg: "bg-band-expired/10",
    border: "border-band-expired/30",
    dot: "bg-band-expired",
  },
};

export function formatDate(value: string | null | undefined): string {
  if (!value) return "Not set";
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, (m ?? 1) - 1, d ?? 1);
  return date.toLocaleDateString("en-SG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// A short human countdown for cards and emails.
export function countdownLabel(expiry: string, now?: Date): string {
  const days = daysUntil(expiry, now);
  if (days < 0) return `Expired ${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} ago`;
  if (days === 0) return "Expires today";
  if (days === 1) return "Expires tomorrow";
  return `${days} days left`;
}
