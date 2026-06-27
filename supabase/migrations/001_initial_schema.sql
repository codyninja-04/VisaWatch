create extension if not exists "uuid-ossp";

create table user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  updated_at timestamptz default now(),
  email text,
  nationality text,                           -- ISO country code
  full_name text,
  nric_last4 text,                            -- last 4 chars only, for reference
  email_alerts boolean default true,
  push_alerts boolean default true,
  alert_days_before integer[] default '{90, 60, 30, 14, 7}'::integer[]
);

create table passes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  -- Pass details
  pass_type text not null check (pass_type in (
    'employment_pass', 's_pass', 'work_permit', 'personalised_ep',
    'entre_pass', 'tech_pass', 'one_pass',
    'dependant_pass', 'long_term_visit_pass', 'student_pass',
    'social_visit_pass', 'in_principle_approval'
  )),
  pass_holder_name text not null,             -- could be spouse/child
  relationship text,                          -- 'self', 'spouse', 'child', 'parent'
  pass_number text,                           -- optional, for reference only
  -- Dates
  issue_date date,
  expiry_date date not null,
  -- Status
  status text default 'active'
    check (status in ('active', 'pending_renewal', 'expired', 'cancelled', 'in_principle')),
  -- Employer context (for EP/S Pass)
  employer_name text,
  uen text,
  -- Renewal tracking
  renewal_submitted_at date,
  renewal_approved_at date,
  notes text
);

create table deadline_alerts (
  id uuid primary key default uuid_generate_v4(),
  pass_id uuid not null references passes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  scheduled_date date not null,
  days_before integer not null,
  alert_type text check (alert_type in ('email', 'push', 'both')),
  sent_at timestamptz,
  status text default 'pending' check (status in ('pending', 'sent', 'skipped')),
  unique (pass_id, days_before)
);

create table qa_conversations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  messages jsonb not null default '[]',
  title text                                  -- auto-generated from first question
);

create table document_checklists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pass_id uuid references passes(id) on delete cascade,
  created_at timestamptz default now(),
  checklist_type text,                        -- 'ep_renewal', 'dp_application', etc.
  title text,
  checklist_items jsonb not null,             -- [{ item, required, completed, notes }]
  is_complete boolean default false
);

-- Indexes
create index idx_passes_user_expiry on passes(user_id, expiry_date asc);
create index idx_passes_status on passes(user_id, status);
create index idx_alerts_scheduled on deadline_alerts(scheduled_date, status);

-- RLS
alter table user_profiles enable row level security;
alter table passes enable row level security;
alter table deadline_alerts enable row level security;
alter table qa_conversations enable row level security;
alter table document_checklists enable row level security;

create policy "own_everything" on user_profiles for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_passes" on passes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_alerts" on deadline_alerts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_qa" on qa_conversations for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_checklists" on document_checklists for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Keep a row in user_profiles for every auth user, carrying their email so the
-- daily cron has somewhere to send alerts.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into user_profiles (user_id, email)
  values (new.id, new.email)
  on conflict (user_id) do update set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
