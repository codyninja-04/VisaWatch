# VisaWatch

A personal immigration status tracker and deadline manager for foreigners living and working in Singapore.

VisaWatch keeps track of every work pass, dependant pass, and renewal deadline for you and your family, counts down the days, and reminds you at 90, 60, 30, 14, and 7 days before anything expires. It also answers plain-English questions about Singapore work passes and immigration, grounded in MOM and ICA guidelines, so you are not digging through government PDFs at midnight.

> VisaWatch provides immigration information for general guidance only. It is not a licensed immigration advisory service and does not constitute legal or immigration advice. Always verify current requirements on mom.gov.sg, ica.gov.sg, or consult a licensed Singapore immigration professional.

## Tech stack

- Next.js 14 (App Router), TypeScript (strict)
- Supabase (Postgres with row level security) for data and auth
- Claude API for the immigration Q&A and document checklist generation
- Resend for email reminders, plus a daily Vercel Cron deadline check
- Tailwind CSS
- Deployed on Vercel

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in your keys
npm run dev
```

Apply the database schema in `supabase/migrations/001_initial_schema.sql` to your Supabase project (SQL editor or the Supabase CLI).

## Environment variables

See `.env.local.example`. You will need a Supabase project, an Anthropic API key, a Resend API key, a `CRON_SECRET` for the daily job, and optional VAPID keys for web push.

## How it fits together

- `app/(app)` is the signed-in shell: dashboard, passes, timeline, Q&A, checklists, settings. `middleware.ts` guards it and refreshes the session.
- `app/api/passes` handles pass CRUD and, on every save, rebuilds the per-pass reminder schedule in `deadline_alerts` (see `lib/alerts.ts`).
- `app/api/cron/deadline-check` runs daily, finds reminders due today, and emails the holder via Resend.
- `app/api/qa` streams Claude's answer back to the chat UI; `app/api/checklist/generate` asks Claude for a tailored document checklist.
- `lib/types.ts` holds the shared logic the whole app agrees on: pass type metadata, date math, and how urgency is banded (green 90+, amber 30 to 90, red under 30).

## What VisaWatch does not do

No automatic MOM or ICA form submission, no EP Online integration, and no legal advice. For complex cases it always points you to a licensed professional.
