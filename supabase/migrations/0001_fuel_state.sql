-- One row per person: the whole app state as JSON, so the phone can back up and restore it.
create table if not exists public.fuel_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.fuel_state enable row level security;

-- Each person can only read and write their own row.
create policy "read own state" on public.fuel_state for select using (auth.uid() = user_id);
create policy "insert own state" on public.fuel_state for insert with check (auth.uid() = user_id);
create policy "update own state" on public.fuel_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
