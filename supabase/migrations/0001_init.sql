-- FacilitatorOS — schema, RLS, storage och realtime.
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tabeller
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  organization text,
  created_at timestamptz default now()
);

create table if not exists workshops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id) on delete cascade,
  title text not null,
  purpose text,
  participants_count int,
  duration_min int,
  context text,                 -- 'physical' | 'digital' | 'hybrid'
  plan jsonb,
  status text default 'draft',  -- 'draft' | 'ready' | 'archived'
  brand jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists slides (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid references workshops(id) on delete cascade,
  position int not null,
  kind text not null,           -- 'content' | 'poll' | 'wordcloud' | 'opentext' | 'ranking'
  title text,
  body text,
  config jsonb,
  created_at timestamptz default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid references workshops(id) on delete cascade,
  code text unique not null,
  current_slide_id uuid references slides(id),
  status text default 'live',   -- 'live' | 'ended'
  summary text,
  started_at timestamptz default now(),
  ended_at timestamptz
);

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  anon_user_id uuid,
  joined_at timestamptz default now()
);

create table if not exists responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  slide_id uuid references slides(id) on delete cascade,
  participant_id uuid references participants(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz default now()
);

create table if not exists knowledge_patterns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  purpose text not null,
  description text not null,
  facilitator_instructions text,
  participant_instructions text,
  duration_min int,
  duration_max int,
  group_size_min int,
  group_size_max int,
  energy text,
  module_kind text,
  source text,
  tags text[]
);

create index if not exists idx_slides_workshop on slides(workshop_id, position);
create index if not exists idx_sessions_workshop on sessions(workshop_id);
create index if not exists idx_responses_session on responses(session_id);
create index if not exists idx_participants_session on participants(session_id);

-- ---------------------------------------------------------------------------
-- Profil skapas automatiskt vid signup
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists workshops_touch on workshops;
create trigger workshops_touch
  before update on workshops
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table workshops enable row level security;
alter table slides enable row level security;
alter table sessions enable row level security;
alter table participants enable row level security;
alter table responses enable row level security;
alter table knowledge_patterns enable row level security;

-- profiles
create policy "read own profile" on profiles for select using (id = auth.uid());
create policy "update own profile" on profiles for update using (id = auth.uid());

-- workshops: ägaren styr allt; publik läsning när en live-session pågår
create policy "owners manage workshops" on workshops for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
create policy "public read live workshops" on workshops for select
  using (exists (
    select 1 from sessions s where s.workshop_id = workshops.id and s.status = 'live'
  ));

-- slides: ägaren styr allt; publik läsning under live-session
create policy "owners manage slides" on slides for all
  using (exists (
    select 1 from workshops w where w.id = slides.workshop_id and w.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from workshops w where w.id = slides.workshop_id and w.owner_id = auth.uid()
  ));
create policy "public read live slides" on slides for select
  using (exists (
    select 1 from sessions s where s.workshop_id = slides.workshop_id and s.status = 'live'
  ));

-- sessions: publik läsning (join via kod); ägaren skapar/uppdaterar
create policy "anyone read sessions" on sessions for select using (true);
create policy "owners insert sessions" on sessions for insert
  with check (exists (
    select 1 from workshops w where w.id = workshop_id and w.owner_id = auth.uid()
  ));
create policy "owners update sessions" on sessions for update
  using (exists (
    select 1 from workshops w where w.id = workshop_id and w.owner_id = auth.uid()
  ));
create policy "owners delete sessions" on sessions for delete
  using (exists (
    select 1 from workshops w where w.id = workshop_id and w.owner_id = auth.uid()
  ));

-- participants: vem som helst kan gå med i en live-session
create policy "anyone read participants" on participants for select using (true);
create policy "join live session" on participants for insert
  with check (exists (
    select 1 from sessions s where s.id = session_id and s.status = 'live'
  ));

-- responses: deltagare skapar svar i live-sessioner; läsbara av alla
create policy "anyone read responses" on responses for select using (true);
create policy "write responses in live session" on responses for insert
  with check (exists (
    select 1 from sessions s where s.id = session_id and s.status = 'live'
  ));

-- knowledge_patterns: publikt läsbart (för agenten)
create policy "anyone read knowledge" on knowledge_patterns for select using (true);

-- ---------------------------------------------------------------------------
-- Storage: branding-bucket för logotyper och bakgrundsbilder
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('branding', 'branding', true)
on conflict (id) do nothing;

create policy "public read branding" on storage.objects for select
  using (bucket_id = 'branding');
create policy "authenticated upload branding" on storage.objects for insert to authenticated
  with check (bucket_id = 'branding');
create policy "authenticated update branding" on storage.objects for update to authenticated
  using (bucket_id = 'branding');

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table responses;
alter publication supabase_realtime add table sessions;
alter publication supabase_realtime add table participants;
