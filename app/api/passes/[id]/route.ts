import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rescheduleAlertsFor } from "@/lib/alerts";
import { PASS_TYPES, PASS_STATUSES } from "@/lib/types";
import type { Database } from "@/lib/supabase/types";

type PassUpdate = Database["public"]["Tables"]["passes"]["Update"];

export const runtime = "nodejs";

function validDate(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  return !Number.isNaN(new Date(v).getTime());
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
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

  const update: PassUpdate = { updated_at: new Date().toISOString() };

  if (body.pass_type !== undefined) {
    if (!(body.pass_type in PASS_TYPES))
      return NextResponse.json({ error: "Invalid pass type" }, { status: 400 });
    update.pass_type = body.pass_type;
  }
  if (body.status !== undefined) {
    if (!(body.status in PASS_STATUSES))
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    update.status = body.status;
  }
  if (body.expiry_date !== undefined) {
    if (!validDate(body.expiry_date))
      return NextResponse.json({ error: "Invalid expiry date" }, { status: 400 });
    update.expiry_date = body.expiry_date;
  }
  if (body.issue_date !== undefined)
    update.issue_date = validDate(body.issue_date) ? body.issue_date : null;
  if (body.renewal_submitted_at !== undefined)
    update.renewal_submitted_at = validDate(body.renewal_submitted_at)
      ? body.renewal_submitted_at
      : null;
  if (body.renewal_approved_at !== undefined)
    update.renewal_approved_at = validDate(body.renewal_approved_at)
      ? body.renewal_approved_at
      : null;
  if (body.pass_holder_name !== undefined)
    update.pass_holder_name = String(body.pass_holder_name).trim();
  if (body.relationship !== undefined) update.relationship = String(body.relationship);
  if (body.pass_number !== undefined)
    update.pass_number = body.pass_number ? String(body.pass_number).trim() : null;
  if (body.employer_name !== undefined)
    update.employer_name = body.employer_name ? String(body.employer_name).trim() : null;
  if (body.uen !== undefined) update.uen = body.uen ? String(body.uen).trim() : null;
  if (body.notes !== undefined)
    update.notes = body.notes ? String(body.notes).trim() : null;

  const { data: pass, error } = await supabase
    .from("passes")
    .update(update)
    .eq("id", params.id)
    .select("*")
    .single();

  if (error || !pass) {
    return NextResponse.json(
      { error: error?.message ?? "Could not update the pass" },
      { status: 500 }
    );
  }

  // If the expiry moved, the whole alert schedule needs to move with it.
  if (update.expiry_date) {
    await rescheduleAlertsFor(supabase, pass.id, user.id, pass.expiry_date);
  }

  return NextResponse.json({ pass });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { error } = await supabase.from("passes").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
