import Link from "next/link";

const FEATURES = [
  {
    title: "Every pass in one place",
    body: "Your Employment Pass, your spouse's DP, the kids' student passes. Track them all, with the countdown that actually matters front and centre.",
  },
  {
    title: "Reminders before it is too late",
    body: "Nudges at 90, 60, 30, 14, and 7 days before any expiry. Renewals take time, so you hear about it while you can still act.",
  },
  {
    title: "Plain-English answers",
    body: "Ask what documents you need or what COMPASS means, and get a clear answer grounded in MOM and ICA guidelines. No midnight PDF hunts.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-surface-line bg-surface-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-500 text-sm text-white">
              V
            </span>
            VisaWatch
          </Link>
          <nav className="flex items-center gap-5 text-sm text-ink-muted">
            <Link href="/login" className="hover:text-brand-600">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-md bg-brand-500 px-3 py-1.5 font-medium text-white hover:bg-brand-600"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-5 py-20 text-center">
          <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            For foreigners living and working in Singapore
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            Never get caught out by a pass expiry again.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">
            VisaWatch keeps track of every work pass, dependant pass, and renewal
            deadline for you and your family, and reminds you long before anything
            runs out. One calm dashboard instead of a folder of expiry dates in
            your head.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600"
            >
              Start tracking, it is free
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-surface-line bg-surface-card px-6 py-3 text-sm font-medium text-ink hover:border-brand-500"
            >
              I already have an account
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 pb-20">
          <div className="grid gap-5 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-surface-line bg-surface-card p-6"
              >
                <h3 className="text-base font-semibold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-surface-line bg-surface-card">
        <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-ink-muted">
          <p className="max-w-3xl">
            VisaWatch provides immigration information for general guidance only.
            It is not a licensed immigration advisory service and does not
            constitute legal or immigration advice. Immigration rules change,
            always verify current requirements on mom.gov.sg, ica.gov.sg, or
            consult a licensed Singapore immigration professional.
          </p>
        </div>
      </footer>
    </div>
  );
}
