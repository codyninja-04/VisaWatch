import Anthropic from "@anthropic-ai/sdk";
import { passTypeLabel, type ChecklistItem, type PassRow } from "@/lib/types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export class ChecklistParseError extends Error {
  raw: string;
  constructor(raw: string) {
    super("Could not parse checklist response from Claude");
    this.name = "ChecklistParseError";
    this.raw = raw;
  }
}

export interface GeneratedChecklist {
  title: string;
  checklist_type: string;
  items: ChecklistItem[];
}

const SYSTEM_PROMPT = `You generate practical document checklists for Singapore work pass and immigration applications, grounded in MOM and ICA guidelines.

Rules:
- Return ONLY valid JSON, no prose, no markdown fences.
- Be specific and realistic about what someone actually needs to gather.
- Mark items "required": true only when MOM/ICA generally requires them, otherwise false for supporting or situational documents.
- Include a short, useful "notes" field where a document has a catch people miss (validity windows, certified translations, originals vs copies).
- Do not invent exact fees or quote precise figures, keep notes about process not numbers.
- 8 to 14 items is a good length.

JSON shape:
{
  "title": "string, short, e.g. Employment Pass renewal documents",
  "checklist_type": "snake_case, e.g. ep_renewal",
  "items": [
    { "item": "string", "required": true, "completed": false, "notes": "string or omit" }
  ]
}`;

// Asks Claude for a checklist tailored to the pass. Never silently fails on bad
// JSON, the raw output is surfaced so the route can log it and offer a retry.
export async function generateChecklist(pass: PassRow): Promise<GeneratedChecklist> {
  const userPrompt = `Generate a document checklist for this case.

Pass type: ${passTypeLabel(pass.pass_type)}
Holder relationship: ${pass.relationship ?? "self"}
Context: this is a renewal or continuation for an existing pass that expires on ${pass.expiry_date}.
${pass.employer_name ? `Employer: ${pass.employer_name}.` : ""}

Produce the checklist as JSON only.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();

  const jsonText = stripFences(text);

  try {
    const parsed = JSON.parse(jsonText) as GeneratedChecklist;
    if (!Array.isArray(parsed.items)) throw new Error("items missing");
    // Normalise every item so the UI can rely on the shape.
    parsed.items = parsed.items.map((it) => ({
      item: String(it.item ?? "").trim(),
      required: Boolean(it.required),
      completed: false,
      notes: it.notes ? String(it.notes).trim() : undefined,
    }));
    parsed.title = String(parsed.title ?? "Document checklist").trim();
    parsed.checklist_type = String(parsed.checklist_type ?? "general").trim();
    return parsed;
  } catch {
    throw new ChecklistParseError(text);
  }
}

function stripFences(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  return (fenced ? fenced[1] : text).trim();
}
