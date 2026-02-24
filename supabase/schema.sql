-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Events Table
create table public.events (
  id uuid not null default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  name text not null,
  date date not null,
  location text,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- Rundown Items Table
create table public.rundown_items (
  id uuid not null default uuid_generate_v4(),
  event_id uuid references public.events(id) on delete cascade not null,
  time text not null,
  activity text not null,
  pic text,
  notes text,
  status text default 'pending', -- pending, in-progress, completed
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- Budget Items Table
create table public.budget_items (
  id uuid not null default uuid_generate_v4(),
  event_id uuid references public.events(id) on delete cascade not null,
  item text not null,
  estimated_low numeric default 0,
  estimated_high numeric default 0,
  actual_cost numeric default 0,
  status text default 'planned', -- planned, purchased
  reasoning text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- Tasks Table
create table public.tasks (
  id uuid not null default uuid_generate_v4(),
  event_id uuid references public.events(id) on delete cascade not null,
  title text not null,
  assignee text,
  due_date timestamp with time zone,
  status text default 'todo', -- todo, in-progress, done
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- Task Policies (inherit from event ownership)
alter table public.tasks enable row level security;

create policy "Users can view tasks for their events" on public.tasks
  for select using (exists (select 1 from public.events where id = tasks.event_id and user_id = auth.uid()));

create policy "Users can insert tasks for their events" on public.tasks
  for insert with check (exists (select 1 from public.events where id = tasks.event_id and user_id = auth.uid()));

create policy "Users can update tasks for their events" on public.tasks
  for update using (exists (select 1 from public.events where id = tasks.event_id and user_id = auth.uid()));

create policy "Users can delete tasks for their events" on public.tasks
  for delete using (exists (select 1 from public.events where id = tasks.event_id and user_id = auth.uid()));
alter table public.rundown_items enable row level security;
alter table public.budget_items enable row level security;

-- RLS Policies
create policy "Users can view their own events" on public.events
  for select using (auth.uid() = user_id);

create policy "Users can insert their own events" on public.events
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own events" on public.events
  for update using (auth.uid() = user_id);

create policy "Users can delete their own events" on public.events
  for delete using (auth.uid() = user_id);

-- Rundown Policies (inherit from event ownership)
create policy "Users can view rundown items for their events" on public.rundown_items
  for select using (exists (select 1 from public.events where id = rundown_items.event_id and user_id = auth.uid()));

create policy "Users can insert rundown items for their events" on public.rundown_items
  for insert with check (exists (select 1 from public.events where id = rundown_items.event_id and user_id = auth.uid()));

create policy "Users can update rundown items for their events" on public.rundown_items
  for update using (exists (select 1 from public.events where id = rundown_items.event_id and user_id = auth.uid()));

create policy "Users can delete rundown items for their events" on public.rundown_items
  for delete using (exists (select 1 from public.events where id = rundown_items.event_id and user_id = auth.uid()));

-- Budget Policies (inherit from event ownership)
create policy "Users can view budget items for their events" on public.budget_items
  for select using (exists (select 1 from public.events where id = budget_items.event_id and user_id = auth.uid()));

create policy "Users can insert budget items for their events" on public.budget_items
  for insert with check (exists (select 1 from public.events where id = budget_items.event_id and user_id = auth.uid()));

create policy "Users can update budget items for their events" on public.budget_items
  for update using (exists (select 1 from public.events where id = budget_items.event_id and user_id = auth.uid()));

create policy "Users can delete budget items for their events" on public.budget_items
  for delete using (exists (select 1 from public.events where id = budget_items.event_id and user_id = auth.uid()));
