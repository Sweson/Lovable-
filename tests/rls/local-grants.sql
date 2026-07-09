-- LOCAL TEST INFRASTRUCTURE ONLY (see local-auth-shim.sql). In a real Supabase
-- project these grants are managed by the platform; here we replicate the same
-- effective privileges so RLS policies are the only thing gating access.

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema auth to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public
  to anon, authenticated, service_role;

grant select on auth.users to anon, authenticated, service_role;

grant execute on all functions in schema public to anon, authenticated, service_role;
