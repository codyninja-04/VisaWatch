"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/passes", label: "Passes" },
  { href: "/timeline", label: "Timeline" },
  { href: "/qa", label: "Ask" },
  { href: "/checklists", label: "Checklists" },
];

export default function AppNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-surface-line bg-surface-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-ink">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-500 text-sm text-white">
            V
          </span>
          VisaWatch
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                isActive(l.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-muted hover:text-brand-600"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/settings"
            className="hidden text-sm text-ink-muted hover:text-brand-600 sm:block"
            title={email}
          >
            Settings
          </Link>
          <button
            onClick={signOut}
            disabled={signingOut}
            className="rounded-md border border-surface-line px-3 py-1.5 text-sm font-medium text-ink hover:border-brand-500 disabled:opacity-60"
          >
            {signingOut ? "..." : "Sign out"}
          </button>
        </div>
      </div>

      {/* Compact nav for small screens */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-surface-line px-3 py-2 sm:hidden scroll-quiet">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${
              isActive(l.href) ? "bg-brand-50 text-brand-700" : "text-ink-muted"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
