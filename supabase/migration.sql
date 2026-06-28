-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query)

create table if not exists decisions (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  source text not null check (source in ('random', 'mood', 'voice')),
  created_at timestamptz not null default now()
);

create index if not exists decisions_created_at_idx on decisions (created_at desc);

-- Enable Row Level Security
alter table decisions enable row level security;

-- This app has no auth/accounts yet, so we allow the public (anon/publishable) key
-- to read and insert. Since there's no login, "public" effectively means "anyone using
-- the deployed app." This is fine for a personal/single-user tool but should be
-- revisited (e.g. scoped by a user_id column + auth) if you ever add multiple users
-- or deploy this somewhere others can access.

create policy "Allow public read access"
  on decisions for select
  using (true);

create policy "Allow public insert access"
  on decisions for insert
  with check (true);
