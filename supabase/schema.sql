-- SoftSpend production schema (Supabase / Postgres)
create table if not exists public.audits (
  id text primary key,
  created_at timestamptz not null default now(),
  inputs jsonb not null,
  result jsonb not null
);
create table if not exists public.leads (
  id uuid primary key,
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  audit_id text references public.audits(id),
  email_status text not null default 'skipped-no-key'
);
alter table public.audits enable row level security;
alter table public.leads enable row level security;
-- No public policies: all access goes through the server with the service-role key.
