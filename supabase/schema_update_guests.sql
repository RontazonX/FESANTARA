-- Add guests table
create table if not exists guests (
  id uuid default uuid_generate_v4() primary key,
  event_id uuid references events(id) on delete cascade not null,
  name text not null,
  email text,
  status text check (status in ('invited', 'confirmed', 'declined')) default 'invited',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table guests enable row level security;

-- Policies
create policy "Users can view guests for their events"
  on guests for select
  using (
    exists (
      select 1 from events
      where events.id = guests.event_id
      and events.user_id = auth.uid()
    )
  );

create policy "Users can insert guests for their events"
  on guests for insert
  with check (
    exists (
      select 1 from events
      where events.id = guests.event_id
      and events.user_id = auth.uid()
    )
  );

create policy "Users can update guests for their events"
  on guests for update
  using (
    exists (
      select 1 from events
      where events.id = guests.event_id
      and events.user_id = auth.uid()
    )
  );

create policy "Users can delete guests for their events"
  on guests for delete
  using (
    exists (
      select 1 from events
      where events.id = guests.event_id
      and events.user_id = auth.uid()
    )
  );

-- Realtime
alter publication supabase_realtime add table guests;
