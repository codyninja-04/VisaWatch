import { createClient } from "@/lib/supabase/server";
import { streamImmigrationQA } from "@/lib/claude/immigration-qa";
import { passTypeShort, type QAMessage } from "@/lib/types";
import type { Json } from "@/lib/supabase/types";

export const runtime = "nodejs";

function sanitizeMessages(input: unknown): QAMessage[] {
  if (!Array.isArray(input)) return [];
  const out: QAMessage[] = [];
  for (const m of input) {
    if (
      m &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim()
    ) {
      out.push({ role: m.role, content: m.content });
    }
  }
  return out;
}

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Not signed in", { status: 401 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }

  const messages = sanitizeMessages(body.messages);
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return new Response("A question is required", { status: 400 });
  }
  const conversationId: string | null = body.conversationId ?? null;

  // Pull a little context so answers are relevant, never to judge a case.
  const [{ data: profile }, { data: passes }] = await Promise.all([
    supabase.from("user_profiles").select("nationality").eq("user_id", user.id).maybeSingle(),
    supabase.from("passes").select("pass_type").eq("user_id", user.id),
  ]);

  const passTypes = Array.from(
    new Set((passes ?? []).map((p) => passTypeShort(p.pass_type)))
  );

  const claudeStream = streamImmigrationQA(messages, {
    passTypes,
    nationality: profile?.nationality ?? "",
  });

  const encoder = new TextEncoder();
  let full = "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of claudeStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            full += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err) {
        console.error("QA stream error:", err);
        if (!full) {
          controller.enqueue(
            encoder.encode(
              "Sorry, something went wrong reaching the assistant. Please try again."
            )
          );
        }
      } finally {
        controller.close();
        // Persist the full exchange after streaming. Best effort, a failed save
        // should never break the answer the user already saw.
        try {
          await persistConversation(supabase, user.id, conversationId, messages, full);
        } catch (err) {
          console.error("Failed to save conversation:", err);
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function persistConversation(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  conversationId: string | null,
  priorMessages: QAMessage[],
  answer: string
) {
  if (!answer.trim()) return;
  const fullThread: QAMessage[] = [...priorMessages, { role: "assistant", content: answer }];
  const title = priorMessages.find((m) => m.role === "user")?.content.slice(0, 80) ?? "Question";

  if (conversationId) {
    await supabase
      .from("qa_conversations")
      .update({ messages: fullThread as unknown as Json })
      .eq("id", conversationId)
      .eq("user_id", userId);
  } else {
    await supabase.from("qa_conversations").insert({
      user_id: userId,
      messages: fullThread as unknown as Json,
      title,
    });
  }
}
