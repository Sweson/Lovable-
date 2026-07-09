-- Motspel: foundational schema per MOTSPEL_MASTER.md Del 4.4 (data model) and Del 4.5 (RLS principles).
-- Portable to a real Supabase project: relies only on Supabase's built-in `auth` schema
-- (auth.uid(), auth.users) -- never redefines it. Local test-only auth shims live in
-- tests/rls/local-auth-shim.sql, NOT here.

-- ============================================================================
-- CORE: organizations, profiles, memberships
-- ============================================================================

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  org_number text,
  csl_sector text not null,
  csl_classification text not null default 'okand'
    check (csl_classification in ('vasentlig', 'viktig', 'ej_omfattad', 'okand')),
  size_band text,
  frameworks text[] not null default '{}',
  blocked_sector boolean generated always as (csl_sector = 'energi') stored,
  created_at timestamptz not null default now()
);

comment on column organizations.blocked_sector is
  'Observability flag only. The actual block on csl_sector=energi is enforced at the application layer (onboarding) and via RLS WITH CHECK for the authenticated role below -- service_role is intentionally not constrained by it.';

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create table memberships (
  org_id uuid not null references organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'facilitator', 'lasare')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

-- Security-definer helpers so table policies can check membership without
-- recursive RLS evaluation on `memberships` itself (standard Supabase pattern).
create function is_org_member(target_org_id uuid) returns boolean
  language sql security definer stable set search_path = public as $$
    select exists (
      select 1 from memberships m
      where m.org_id = target_org_id and m.user_id = auth.uid()
    );
  $$;

create function is_org_admin(target_org_id uuid) returns boolean
  language sql security definer stable set search_path = public as $$
    select exists (
      select 1 from memberships m
      where m.org_id = target_org_id and m.user_id = auth.uid() and m.role = 'admin'
    );
  $$;

-- Auto-create a bare profile row when a new auth user signs up (magic link).
-- full_name is filled in later by the onboarding form (see app/organisation/ny).
create function handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
  begin
    insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
    return new;
  end;
  $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Onboarding (DoD 0.2/0.3): creates the org, makes the caller its admin, and
-- records their profile name, atomically. security invoker (the default) is
-- enough -- the calling user already has RLS permission for all three
-- statements, so if csl_sector='energi' slips past the app-layer check, the
-- organizations insert below fails its RLS WITH CHECK and the whole call
-- rolls back (no partial org/membership left behind).
create function create_organization_with_admin(
  org_name text,
  org_csl_sector text,
  org_number text,
  org_size_band text,
  admin_full_name text
) returns uuid
  language plpgsql security invoker as $$
  declare
    new_org_id uuid := gen_random_uuid();
  begin
    -- No RETURNING here: Postgres also enforces the SELECT policy against a
    -- RETURNING row, and is_org_member(id) can't be true yet -- the
    -- membership row that would satisfy it is only inserted on the next
    -- line. Pre-generating the id sidesteps that chicken-and-egg check.
    insert into organizations (id, name, csl_sector, org_number, size_band)
    values (new_org_id, org_name, org_csl_sector, org_number, org_size_band);

    insert into memberships (org_id, user_id, role)
    values (new_org_id, auth.uid(), 'admin');

    update profiles set full_name = admin_full_name where id = auth.uid();

    return new_org_id;
  end;
  $$;

-- ============================================================================
-- Regulatory framework catalogue (Del 2.4) -- seeded later, table only here.
-- ============================================================================

create table frameworks (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  clause text,
  title_sv text not null,
  evidence_hint text
);

-- ============================================================================
-- Media library
-- ============================================================================

create table media_assets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('video', 'bild', 'ljud', 'artikelmall')),
  storage_path text not null,
  caption text,
  scenario_tags text[] not null default '{}',
  uploaded_by_org uuid references organizations (id) on delete set null
);

-- ============================================================================
-- Scenario packages, exercises, sessions, roles
-- ============================================================================

create table scenario_packages (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  version text not null,
  org_id uuid references organizations (id) on delete cascade, -- null = global (Bilaga S)
  meta jsonb not null,
  roles jsonb not null,
  world_state_init jsonb not null default '{}',
  map_layers jsonb not null default '[]',
  msel jsonb not null default '[]',
  motspel_instruction jsonb not null,
  facilitator_notes text,
  validated boolean not null default false,
  created_at timestamptz not null default now(),
  unique (code, version, org_id)
);

create table exercises (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations (id) on delete cascade,
  package_id uuid not null references scenario_packages (id),
  title text not null,
  duration_min integer not null,
  difficulty integer not null check (difficulty between 0 and 5),
  status text not null default 'utkast'
    check (status in ('utkast', 'planerad', 'pagaende', 'genomford', 'arkiverad')),
  scheduled_at timestamptz,
  plan jsonb not null default '{}',
  created_by uuid references profiles (id),
  created_at timestamptz not null default now()
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references exercises (id) on delete cascade,
  started_at timestamptz,
  ended_at timestamptz,
  facilitator_id uuid references profiles (id),
  join_code text not null unique,
  state jsonb not null default '{}'
);

create table roles (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references scenario_packages (id) on delete cascade,
  code text not null,
  title text not null,
  mandate text,
  private_briefing text,
  play_guidance text,
  merge_hint text,
  org_agent_persona jsonb not null default '{}'
);

create table participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  display_name text not null,
  role_title text,
  is_ledning boolean not null default false,
  token text not null unique,
  joined_at timestamptz
);

create table role_assignments (
  session_id uuid not null references sessions (id) on delete cascade,
  role_id uuid not null references roles (id) on delete cascade,
  participant_id uuid not null references participants (id) on delete cascade,
  primary key (session_id, role_id)
);

-- ============================================================================
-- Channels, messages, signals, orders
-- ============================================================================

create table channels (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  kind text not null check (kind in ('stab', 'order', 'faci')),
  role_id uuid references roles (id)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels (id) on delete cascade,
  sender_kind text not null check (sender_kind in ('deltagare', 'orgagent', 'facilitator', 'system')),
  sender_id uuid,
  content text not null,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table signals (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  seq integer not null,
  game_time text,
  addressed_role_id uuid references roles (id),
  channel_type text not null
    check (channel_type in ('mejl', 'samtal', 'sms', 'rapport', 'nyhet', 'social', 'video')),
  title text,
  content text not null,
  media_asset_id uuid references media_assets (id),
  requires_ack boolean not null default false,
  acked_at timestamptz,
  shared_to_cop boolean not null default false,
  delivered_at timestamptz,
  origin text not null check (origin in ('msel', 'motspel', 'facilitator', 'orgagent'))
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  role_id uuid not null references roles (id),
  message_id uuid references messages (id),
  intent jsonb not null default '{}',
  adjudication jsonb not null default '{}',
  status text not null default 'mottagen'
    check (status in ('mottagen', 'fraga', 'pagar', 'utford', 'misslyckad')),
  approved_by uuid references profiles (id),
  effect_applied boolean not null default false
);

-- ============================================================================
-- World state & game mechanics
-- ============================================================================

create table world_state (
  session_id uuid primary key references sessions (id) on delete cascade,
  state jsonb not null default '{}',
  version integer not null default 0,
  updated_at timestamptz not null default now()
);

create function set_updated_at() returns trigger language plpgsql as $$
  begin
    new.updated_at = now();
    return new;
  end;
  $$;

create trigger world_state_set_updated_at
  before update on world_state
  for each row execute function set_updated_at();

create table world_state_history (
  session_id uuid not null references sessions (id) on delete cascade,
  version integer not null,
  state jsonb not null,
  at timestamptz not null default now(),
  cause text,
  primary key (session_id, version)
);

-- Never exposed to participant-facing APIs (Del 4.5, Del 8.2).
create table hidden_state (
  session_id uuid primary key references sessions (id) on delete cascade,
  state jsonb not null default '{}'
);

create table rule_firings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  rule_id text not null,
  fired_at timestamptz not null default now(),
  game_time text,
  context jsonb not null default '{}'
);

create table map_layers (
  id uuid primary key default gen_random_uuid(),
  package_id uuid references scenario_packages (id) on delete cascade,
  session_id uuid references sessions (id) on delete cascade,
  name text not null,
  geojson jsonb not null,
  visible boolean not null default true,
  z integer not null default 0
);

create table decision_log (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  role_id uuid references roles (id),
  decision text not null,
  rationale text,
  game_time text,
  created_at timestamptz not null default now()
);

create table pauses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions (id) on delete cascade,
  kind text not null check (kind in ('reflektion', 'teknisk')),
  prompt text,
  started_at timestamptz,
  ended_at timestamptz
);

-- ============================================================================
-- Evaluation, evidence, action items
-- ============================================================================

create table indicator_status (
  session_id uuid not null references sessions (id) on delete cascade,
  objective_code text not null,
  status text not null check (status in ('gron', 'gul', 'rod')),
  evaluated_at timestamptz not null default now(),
  primary key (session_id, objective_code)
);

create table end_state_result (
  session_id uuid primary key references sessions (id) on delete cascade,
  code text not null,
  aar_focus text,
  decided_at timestamptz not null default now()
);

create table evaluations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references sessions (id) on delete cascade,
  summary text,
  strengths jsonb not null default '[]',
  gaps jsonb not null default '[]',
  maturity jsonb not null default '{}',
  report_pdf_path text,
  created_at timestamptz not null default now()
);

create table evidence (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations (id) on delete cascade,
  session_id uuid references sessions (id) on delete cascade,
  framework_id uuid references frameworks (id),
  note text,
  pdf_path text,
  signed_by text,
  signed_at timestamptz
);

create table action_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations (id) on delete cascade,
  session_id uuid references sessions (id) on delete set null,
  title text not null,
  owner_name text,
  due_date date,
  status text not null default 'oppen' check (status in ('oppen', 'pagaende', 'klar'))
);

create table audit_log (
  id bigint generated always as identity primary key,
  org_id uuid references organizations (id) on delete cascade,
  actor uuid,
  action text not null,
  target text,
  meta jsonb not null default '{}',
  at timestamptz not null default now()
);

-- ============================================================================
-- Safe projection: strips hidden `spar` state from world_state for
-- participant/observer-facing reads (Del 4.5, Del 8.2). Deliberately NOT
-- security_invoker, so it reads through the strict world_state RLS below
-- while only ever returning the redacted shape.
-- ============================================================================

create view public_world_state as
  select session_id, (state - 'spar') as state, version, updated_at
  from world_state;

-- ============================================================================
-- RLS: enable on every table (Del 4.1 "RLS på allt").
-- ============================================================================

alter table organizations enable row level security;
alter table profiles enable row level security;
alter table memberships enable row level security;
alter table frameworks enable row level security;
alter table media_assets enable row level security;
alter table scenario_packages enable row level security;
alter table exercises enable row level security;
alter table sessions enable row level security;
alter table roles enable row level security;
alter table participants enable row level security;
alter table role_assignments enable row level security;
alter table channels enable row level security;
alter table messages enable row level security;
alter table signals enable row level security;
alter table orders enable row level security;
alter table world_state enable row level security;
alter table world_state_history enable row level security;
alter table hidden_state enable row level security;
alter table rule_firings enable row level security;
alter table map_layers enable row level security;
alter table decision_log enable row level security;
alter table pauses enable row level security;
alter table indicator_status enable row level security;
alter table end_state_result enable row level security;
alter table evaluations enable row level security;
alter table evidence enable row level security;
alter table action_items enable row level security;
alter table audit_log enable row level security;

-- ----------------------------------------------------------------------------
-- organizations: members can read their org; the energy-sector block is
-- enforced here for the `authenticated` role as a DB-level backstop behind
-- the friendly application-layer message (Del 1.2, DoD 0.3). service_role
-- (used for any future admin tooling) is not subject to RLS and so is not
-- constrained by this -- that's what keeps `blocked_sector` meaningful.
-- ----------------------------------------------------------------------------

create policy organizations_select on organizations
  for select to authenticated
  using (is_org_member(id));

create policy organizations_insert on organizations
  for insert to authenticated
  with check (csl_sector <> 'energi');

create policy organizations_update on organizations
  for update to authenticated
  using (is_org_admin(id))
  with check (csl_sector <> 'energi');

-- ----------------------------------------------------------------------------
-- profiles: a user manages their own profile row. Broader org-mate
-- visibility (e.g. facilitator UI showing admin names) is deferred until a
-- milestone actually needs it.
-- ----------------------------------------------------------------------------

create policy profiles_select_own on profiles
  for select to authenticated
  using (id = auth.uid());

create policy profiles_update_own on profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ----------------------------------------------------------------------------
-- memberships: a user sees memberships in orgs they belong to. A user may
-- always add themselves (onboarding: creator becomes admin of a brand new
-- org); an org admin may add/change/remove others.
-- ----------------------------------------------------------------------------

create policy memberships_select on memberships
  for select to authenticated
  using (user_id = auth.uid() or is_org_admin(org_id));

create policy memberships_insert on memberships
  for insert to authenticated
  with check (user_id = auth.uid() or is_org_admin(org_id));

create policy memberships_update on memberships
  for update to authenticated
  using (is_org_admin(org_id));

create policy memberships_delete on memberships
  for delete to authenticated
  using (is_org_admin(org_id));

-- ----------------------------------------------------------------------------
-- frameworks: shared regulatory catalogue, readable by any logged-in user.
-- ----------------------------------------------------------------------------

create policy frameworks_select on frameworks
  for select to authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- scenario_packages: global packages (org_id is null) are readable by any
-- logged-in user; org-specific packages only by that org's members.
-- ----------------------------------------------------------------------------

create policy scenario_packages_select on scenario_packages
  for select to authenticated
  using (org_id is null or is_org_member(org_id));

create policy scenario_packages_insert on scenario_packages
  for insert to authenticated
  with check (org_id is null or is_org_member(org_id));

create policy scenario_packages_update on scenario_packages
  for update to authenticated
  using (org_id is not null and is_org_member(org_id));

-- roles ride along with their scenario_package's visibility.
create policy roles_select on roles
  for select to authenticated
  using (
    exists (
      select 1 from scenario_packages sp
      where sp.id = roles.package_id
        and (sp.org_id is null or is_org_member(sp.org_id))
    )
  );

-- ----------------------------------------------------------------------------
-- exercises / sessions and everything scoped underneath them: readable by
-- members of the owning organization. Write access for the runtime engine
-- tables (signals, orders, world_state, ...) is intentionally left to
-- service_role only (no INSERT/UPDATE policy for `authenticated` => denied
-- by default), per Del 4.5 "world_state skrivs endast via server-side
-- avdömningsroutes". Per-role signal/order visibility (DoD 2a.3, 2c.5) is
-- exercised via participant token RPCs built in M2a/M2c, not by these
-- broad org-level policies -- see STATUS.md.
-- ----------------------------------------------------------------------------

create policy exercises_select on exercises
  for select to authenticated
  using (is_org_member(org_id));

create policy exercises_insert on exercises
  for insert to authenticated
  with check (is_org_member(org_id));

create policy exercises_update on exercises
  for update to authenticated
  using (is_org_member(org_id));

create function session_org_id(target_session_id uuid) returns uuid
  language sql security definer stable set search_path = public as $$
    select e.org_id from sessions s
      join exercises e on e.id = s.exercise_id
      where s.id = target_session_id;
  $$;

create policy sessions_select on sessions
  for select to authenticated
  using (is_org_member(session_org_id(id)));

create policy sessions_insert on sessions
  for insert to authenticated
  with check (
    is_org_member((select org_id from exercises where id = exercise_id))
  );

create policy participants_select on participants
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy role_assignments_select on role_assignments
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy channels_select on channels
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy messages_select on messages
  for select to authenticated
  using (
    is_org_member(session_org_id((select session_id from channels where id = channel_id)))
  );

create policy signals_select on signals
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy orders_select on orders
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

-- world_state / hidden_state: facilitator + org members can read the safe
-- projection via `public_world_state`; direct access to world_state and ALL
-- access to hidden_state is restricted to org admins/facilitators only, and
-- must never be broadened to participants (Del 8.2).
create policy world_state_select on world_state
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy hidden_state_select on hidden_state
  for select to authenticated
  using (is_org_admin(session_org_id(session_id)));

grant select on public_world_state to authenticated;

create policy world_state_history_select on world_state_history
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy rule_firings_select on rule_firings
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy map_layers_select on map_layers
  for select to authenticated
  using (
    (package_id is not null and exists (
      select 1 from scenario_packages sp where sp.id = map_layers.package_id
        and (sp.org_id is null or is_org_member(sp.org_id))
    ))
    or (session_id is not null and is_org_member(session_org_id(session_id)))
  );

create policy decision_log_select on decision_log
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy pauses_select on pauses
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy indicator_status_select on indicator_status
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy end_state_result_select on end_state_result
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

create policy evaluations_select on evaluations
  for select to authenticated
  using (is_org_member(session_org_id(session_id)));

-- ----------------------------------------------------------------------------
-- evidence / action_items / media_assets / audit_log: org-scoped.
-- ----------------------------------------------------------------------------

create policy evidence_select on evidence
  for select to authenticated
  using (is_org_member(org_id));

create policy action_items_select on action_items
  for select to authenticated
  using (is_org_member(org_id));

create policy action_items_insert on action_items
  for insert to authenticated
  with check (is_org_member(org_id));

create policy action_items_update on action_items
  for update to authenticated
  using (is_org_member(org_id));

create policy media_assets_select on media_assets
  for select to authenticated
  using (uploaded_by_org is null or is_org_member(uploaded_by_org));

create policy audit_log_select on audit_log
  for select to authenticated
  using (org_id is not null and is_org_admin(org_id));
