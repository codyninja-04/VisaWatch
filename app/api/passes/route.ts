import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rescheduleAlertsFor } from "@/lib/alerts";
import { PASS_TYPES, PASS_STATUSES, type PassType, type PassStatus } from "@/lib/types";
import type { Database } from "@/lib/supabase/types";

type PassInsert = Database["public"]["Tables"]["passes"]["Insert"];

export const runtime = "nodejs";

function isPassType(v: unknown): v is PassType {
  return typeof v === "string" && v in PASS_TYPES;
}
function isStatus(v: unknown): v is PassStatus {
  return typeof v === "string" && v in PASS_STATUSES;
}
// Loose date check, we just want YYYY-MM-DD and a real calendar date.
function validDate(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v);
  return !Number.isNaN(d.getTime());
}

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { data, error } = await supabase
    .from("passes")
    .select("*")
    .order("expiry_date", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ passes: data });
}

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!isPassType(body.pass_type)) {
    return NextResponse.json({ error: "Choose a valid pass type" }, { status: 400 });
  }
  if (typeof body.pass_holder_name !== "string" || !body.pass_holder_name.trim()) {
    return NextResponse.json({ error: "Who holds this pass?" }, { status: 400 });
  }
  if (!validDate(body.expiry_date)) {
    return NextResponse.json({ error: "A valid expiry date is required" }, { status: 400 });
  }
  if (body.issue_date && !validDate(body.issue_date)) {
    return NextResponse.json({ error: "Issue date is not a valid date" }, { status: 400 });
  }

  const payload: PassInsert = {
    user_id: user.id,
    pass_type: body.pass_type,
    pass_holder_name: String(body.pass_holder_name).trim(),
    relationship: body.relationship ? String(body.relationship) : "self",
    pass_number: body.pass_number ? String(body.pass_number).trim() : null,
    issue_date: validDate(body.issue_date) ? body.issue_date : null,
    expiry_date: body.expiry_date,
    status: isStatus(body.status) ? body.status : "active",
    employer_name: body.employer_name ? String(body.employer_name).trim() : null,
    uen: body.uen ? String(body.uen).trim() : null,
    notes: body.notes ? String(body.notes).trim() : null,
  };

  const { data: pass, error } = await supabase
    .from("passes")
    .insert(payload)
    .select("*")
    .single();

  if (error || !pass) {
    return NextResponse.json(
      { error: error?.message ?? "Could not save the pass" },
      { status: 500 }
    );
  }

  await rescheduleAlertsFor(supabase, pass.id, user.id, pass.expiry_date);

  return NextResponse.json({ pass });
}
