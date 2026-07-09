-- LOCAL TEST INFRASTRUCTURE ONLY. Never run against a real Supabase project --
-- Supabase already provides a real `auth` schema and anon/authenticated/service_role
-- roles; this file exists solely so `npm run test:rls` / `test:hidden` can exercise
-- the RLS policies in supabase/migrations/ against a throwaway local Postgres that
-- doesn't have the full Supabase platform behind it.
--
-- auth.uid() below is a faithful reimplementation of Supabase's real function
-- (reads the `request.jwt.claim.sub` GUC set per-request by PostgREST/GoTrue in
-- production; our tests set it manually per connection to simulate a logged-in user).

create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key default gen_random_uuid(),
  email text
);

create or replace function auth.uid() returns uuid
  language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;

create or replace function auth.role() returns text
  language sql stable as $$
    select nullif(current_setting('request.jwt.claim.role', true), '')::text
  $$;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin bypassrls;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'app_test_runner') then
    -- LOGIN role the test suite connects as, then SET ROLE into anon/authenticated
    -- per query -- mirrors how PostgREST switches roles per-request in production.
    create role app_test_runner login password 'app_test_runner' superuser;
  end if;
end $$;
