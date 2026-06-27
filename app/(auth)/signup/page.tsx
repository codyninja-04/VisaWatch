"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "working" | "confirm" | "error">("idle");
  const [message, setMessage] = useState("");

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setStatus("error");
      setMessage("Use at least 8 characters for your password.");
      return;
    }
    setStatus("working");
    setMessage("");

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined,
      },
    });

    if (error) {
      setStatus("error");
      setMessage(error.message);
      return;
    }

    // If email confirmation is on, there is no session yet. Otherwise we are in.
    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setStatus("confirm");
    }
  }

  if (status === "confirm") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
        <div className="rounded-2xl border border-band-safe/30 bg-band-safe/10 p-6 text-center">
          <h1 className="text-xl font-semibold text-ink">Check your inbox</h1>
          <p className="mt-2 text-sm text-ink-muted">
            We sent a confirmation link to{" "}
            <span className="font-medium text-ink">{email}</span>. Click it to
            finish setting up your account, then sign in.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
          >
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <Link href="/" className="mb-8 flex items-center gap-2 font-semibold text-ink">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-500 text-sm text-white">
          V
        </span>
        VisaWatch
      </Link>

      <h1 className="text-2xl font-semibold text-ink">Create your account</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Free to start. Track your passes and never miss a renewal window.
      </p>

      <form onSubmit={signUp} className="mt-6 space-y-3">
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-lg border border-surface-line bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (at least 8 characters)"
          className="w-full rounded-lg border border-surface-line bg-surface-card px-3 py-2.5 text-ink outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={status === "working"}
          className="w-full rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {status === "working" ? "Creating account..." : "Create account"}
        </button>
        {status === "error" && (
          <p className="rounded-md bg-band-urgent/10 px-3 py-2 text-sm text-band-urgent">
            {message}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
