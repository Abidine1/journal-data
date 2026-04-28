-- Run this in your Supabase SQL Editor to set up all tables

-- Playbook setups
create table if not exists playbook_setups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rules text default '',
  mistakes text default '',
  created_at timestamptz default now()
);

-- Example screenshots for playbook setups
create table if not exists playbook_screenshots (
  id uuid primary key default gen_random_uuid(),
  setup_id uuid references playbook_setups(id) on delete cascade,
  url text not null,
  created_at timestamptz default now()
);

-- Daily journal entries (one per day)
create table if not exists daily_journal (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  recap text default '',
  emotional_state int default 5 check (emotional_state between 1 and 10),
  created_at timestamptz default now()
);

-- Individual trades
create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  symbol text not null,
  direction text check (direction in ('long', 'short')),
  r_result numeric(6,2) not null,
  setup_id uuid references playbook_setups(id) on delete set null,
  notes text default '',
  screenshot_url text,
  created_at timestamptz default now()
);

-- Best opportunity per day
create table if not exists best_opportunities (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  explanation text default '',
  screenshot_url text,
  created_at timestamptz default now()
);

-- Market prep entries (one per day)
create table if not exists market_prep (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  key_levels text default '',
  bias text check (bias in ('long', 'short', 'neutral')) default 'neutral',
  bias_notes text default '',
  readiness int default 7 check (readiness between 1 and 10),
  readiness_notes text default '',
  created_at timestamptz default now()
);

-- Personal goals
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  target_date date,
  completed boolean default false,
  created_at timestamptz default now()
);

-- Daily checklist rule items (configured once)
create table if not exists checklist_items (
  id uuid primary key default gen_random_uuid(),
  rule text not null,
  order_index int default 0,
  created_at timestamptz default now()
);

-- Daily log of checklist completion
create table if not exists checklist_logs (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  item_id uuid references checklist_items(id) on delete cascade,
  followed boolean default false,
  unique(date, item_id)
);

-- Weekly / monthly reviews
create table if not exists weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  period_start date not null,
  period_end date not null,
  period_type text check (period_type in ('weekly', 'monthly')) default 'weekly',
  what_worked text default '',
  what_didnt text default '',
  focus_next text default '',
  created_at timestamptz default now()
);

-- Storage bucket for screenshots (run separately in Storage settings or via SQL)
-- Create a bucket named "screenshots" and set it to public
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', true)
on conflict do nothing;
