-- Adds ONE new table for the Today page. No existing table is read or changed. Safe to run again.
create table if not exists public.today_tasks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  notes text not null default '',
  due_on date,
  priority smallint not null default 0,
  list text not null default '',
  repeats text not null default 'none',
  steps jsonb not null default '[]'::jsonb,
  done_on date,
  next_id uuid,
  deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists today_tasks_user on public.today_tasks (user_id);
alter table public.today_tasks enable row level security;
drop policy if exists "today_tasks own rows" on public.today_tasks;
create policy "today_tasks own rows" on public.today_tasks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.today_tasks to authenticated;
