import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateChecklist, ChecklistParseError } from "@/lib/claude/generate-checklist";
import type { Json } from "@/lib/supabase/types";

export const runtime = "nodejs";
export const maxDuration = 30;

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

  const passId: string | undefined = body.passId;
  if (!passId) {
    return NextResponse.json({ error: "A pass is required" }, { status: 400 });
  }

  // RLS already scopes this to the signed-in user, so a missing row means it is
  // not theirs or does not exist.
  const { data: pass, error: passError } = await supabase
    .from("passes")
    .select("*")
    .eq("id", passId)
    .maybeSingle();

  if (passError || !pass) {
    return NextResponse.json({ error: "Pass not found" }, { status: 404 });
  }

  let generated;
  try {
    generated = await generateChecklist(pass);
  } catch (err) {
    if (err instanceof ChecklistParseError) {
      console.error("Checklist parse error. Raw output:\n", err.raw);
      return NextResponse.json(
        {
          error: "We could not build a reliable checklist just now. Please try again.",
          retryable: true,
        },
        { status: 502 }
      );
    }
    console.error("Checklist generation failed:", err);
    return NextResponse.json(
      { error: "Something went wrong building the checklist. Please try again.", retryable: true },
      { status: 500 }
    );
  }

  const { data: saved, error: saveError } = await supabase
    .from("document_checklists")
    .insert({
      user_id: user.id,
      pass_id: pass.id,
      checklist_type: generated.checklist_type,
      title: generated.title,
      checklist_items: generated.items as unknown as Json,
      is_complete: false,
    })
    .select("id")
    .single();

  if (saveError || !saved) {
    console.error("Failed to save checklist:", saveError);
    return NextResponse.json(
      { error: "We built the checklist but could not save it. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ id: saved.id });
}
