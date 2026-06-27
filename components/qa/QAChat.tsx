"use client";

import { useRef, useState, useEffect } from "react";
import DisclaimerBanner from "./DisclaimerBanner";
import SuggestedQuestions from "./SuggestedQuestions";
import type { QAMessage } from "@/lib/types";

export default function QAChat() {
  const [messages, setMessages] = useState<QAMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || streaming) return;

    const next: QAMessage[] = [...messages, { role: "user", content: trimmed }];
    // Add the user message plus an empty assistant slot we will stream into.
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      if (!res.ok || !res.body) {
        const text = (await res.text().catch(() => "")) || "Something went wrong. Please try again.";
        appendToLast(text);
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        appendToLast(decoder.decode(value, { stream: true }));
      }
    } catch {
      appendToLast("\n\nSorry, the connection dropped. Please try again.");
    } finally {
      setStreaming(false);
    }
  }

  function appendToLast(chunk: string) {
    setMessages((prev) => {
      const copy = [...prev];
      const last = copy[copy.length - 1];
      if (last && last.role === "assistant") {
        copy[copy.length - 1] = { ...last, content: last.content + chunk };
      }
      return copy;
    });
  }

  const empty = messages.length === 0;

  return (
    <div className="flex h-[calc(100vh-13rem)] flex-col">
      <DisclaimerBanner />

      <div ref={scrollRef} className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1 scroll-quiet">
        {empty ? (
          <div className="py-8">
            <p className="text-sm text-ink-muted">
              Ask anything about Singapore work passes and immigration. Here are a
              few to start with:
            </p>
            <div className="mt-4">
              <SuggestedQuestions onPick={ask} disabled={streaming} />
            </div>
          </div>
        ) : (
          messages.map((m, i) => <Bubble key={i} message={m} streaming={streaming && i === messages.length - 1} />)
        )}
      </div>

      {!empty && (
        <div className="pt-3">
          <SuggestedQuestions onPick={ask} disabled={streaming} />
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-3 flex items-end gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(input);
            }
          }}
          rows={1}
          placeholder="Ask about EP, S Pass, DP, renewals..."
          className="max-h-32 flex-1 resize-none rounded-xl border border-surface-line bg-surface-card px-4 py-3 text-sm text-ink outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
        >
          {streaming ? "..." : "Ask"}
        </button>
      </form>
    </div>
  );
}

function Bubble({ message, streaming }: { message: QAMessage; streaming: boolean }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-brand-500 text-white"
            : "border border-surface-line bg-surface-card text-ink"
        }`}
      >
        {message.content ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <span className="text-ink-muted">Thinking...</span>
        )}
        {!isUser && message.content && (
          <a
            href="https://www.mom.gov.sg"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-xs font-medium text-brand-600 hover:underline"
          >
            Verify on mom.gov.sg
          </a>
        )}
        {streaming && !isUser && message.content && (
          <span className="ml-1 inline-block h-3 w-1 animate-pulse bg-ink-muted align-middle" />
        )}
      </div>
    </div>
  );
}
