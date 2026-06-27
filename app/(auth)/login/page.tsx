"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");
  const [message, setMessage] = useState("");

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setStatus("working");
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2 font-semibold text-ink">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-500 text-sm text-white">
          V
        </span>
        VisaWatch
      </Link>

      <h1 className="text-2xl font-semibold text-ink">Welcome back</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Sign in to see your passes and upcoming deadlines.
      </p>

      <form onSubmit={signIn} className="mt-6 space-y-3">
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-surface-line bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
        />
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-lg border border-surface-line bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={status === "working"}
          className="w-full rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {status === "working" ? "Signing in..." : "Sign in"}
        </button>
        {status === "error" && (
          <p className="rounded-md bg-band-urgent/10 px-3 py-2 text-sm text-band-urgent">
            {message}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        New here?{" "}
        <Link href="/signup" className="text-brand-600 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
