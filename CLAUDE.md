# VisaWatch

## What This App Does

VisaWatch is a personal immigration status tracker and deadline manager for foreigners living and working in Singapore. It tracks your current pass type, all renewal deadlines, dependent pass statuses, and notifies you 90/60/30/14/7 days before anything expires. It also has a plain-English Q&A powered by Claude that answers Singapore immigration questions based on official MOM and ICA guidelines, so no more googling through government PDFs at midnight.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict)
- **Database**: Supabase (PostgreSQL with RLS)
- **Auth**: Supabase Auth (email and password)
- **AI**: Claude API, immigration Q&A and document checklist generation
- **Notifications**: Resend (email) plus Web Push (in-app, optional)
- **Cron**: Vercel Cron, daily deadline checker
- **Styling**: Tailwind CSS
- **Deployment**: Vercel

---

## Project Layout

```
app/
  (auth)/login, (auth)/signup        Email + password auth
  (app)/dashboard                    Next deadline + all passes + timeline strip
  (app)/passes                       List, add, and pass detail with history
  (app)/timeline                     Chronological deadline view
  (app)/qa                           Streaming immigration Q&A chat
  (app)/checklists                   Generated document checklists
  (app)/settings                     Profile + reminder thresholds
  api/passes                         Pass CRUD, reschedules alerts on save
  api/qa                             Streaming Q&A
  api/checklist/generate             Claude-generated checklist
  api/cron/deadline-check            Daily, emails reminders due today
components/                          Dashboard, passes, qa, checklists UI
lib/                                 Supabase clients, Claude calls, alerts, shared types
supabase/migrations/                 Schema with RLS
```

---

## Key Design Decisions

- The countdown in days is the biggest number on every pass card, because it is the only figure that really matters at a glance.
- Urgency is banded in one place (`lib/types.ts`): green at 90+ days, amber from 30 to 90, red under 30. The dashboard, timeline, emails, and the persistent banner all read from it.
- When a pass expires in under 30 days, a non-dismissible banner sits at the top of every app page.
- Reminder dates are precomputed into `deadline_alerts` whenever a pass is saved, so the daily cron stays dumb and cheap.
- Every Q&A answer carries a non-dismissible disclaimer and a "verify on mom.gov.sg" link. Answers are framed as guidance, never as a determination.

---

## Color Palette

```
Background    #F8FAFC      Surface       #FFFFFF      Border        #E2E8F0
Safe (90+)    #16A34A      Warning 30-90 #D97706      Urgent <30    #DC2626
Expired       #6B7280      Primary       #1D4ED8      Text          #0F172A
```

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
RESEND_API_KEY=
CRON_SECRET=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Monetization

- **Free**: Track a couple of passes, core alerts, limited Q&A
- **Pro**: Unlimited passes, all alert thresholds, unlimited Q&A, checklist generation, family tracking

---

## Legal Disclaimer

VisaWatch provides immigration information for general guidance only. It is not a licensed immigration advisory service and does not constitute legal or immigration advice. Immigration rules change, always verify current requirements on mom.gov.sg, ica.gov.sg, or consult a licensed Singapore immigration professional.

---

## What Not to Build

- No automatic MOM or ICA form submission on the user's behalf
- No integration with EP Online or EPOL (not a licensed agent)
- No legal advice, always redirect to licensed professionals for complex cases
- No Malaysia or regional immigration in v1
