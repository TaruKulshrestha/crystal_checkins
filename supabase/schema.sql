-- Run this in the Supabase SQL editor, then run seed.sql for demo data.

create table if not exists public.reviews (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text not null,
  employee_name   text not null,
  manager_id      text not null,
  month           date not null check (extract(day from month) = 1),
  output_quality  smallint not null check (output_quality between 1 and 5),
  attendance      smallint not null check (attendance between 1 and 5),
  teamwork        smallint not null check (teamwork between 1 and 5),
  comment         text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (employee_id, month)
);

create index if not exists reviews_employee_month_idx on public.reviews (employee_id, month desc);

create table if not exists public.growth_summaries (
  employee_id  text primary key,
  version      text not null,
  content      jsonb not null,
  created_at   timestamptz not null default now()
);

-- The app talks to Supabase only from server routes using the service role key.
-- RLS stays on with no policies, so the public anon key cannot read or write anything.
alter table public.reviews enable row level security;
alter table public.growth_summaries enable row level security;
