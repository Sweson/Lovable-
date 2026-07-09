import { Client } from "pg";
import { randomUUID } from "node:crypto";

// Local-only throwaway database created by scripts/test-db-reset.sh -- never
// points at a real Supabase project. See tests/rls/local-auth-shim.sql.
const CONNECTION_STRING =
  process.env.DATABASE_URL ??
  "postgres://postgres:motspel_local_test_only@127.0.0.1:5432/motspel_test";

export async function withSuperuser<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: CONNECTION_STRING });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

/** Opens a connection acting as a given (simulated) authenticated Supabase user. */
export async function withUser<T>(
  userId: string,
  fn: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client({ connectionString: CONNECTION_STRING });
  await client.connect();
  try {
    await client.query("set role authenticated");
    await client.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
    return await fn(client);
  } finally {
    await client.end();
  }
}

export async function createTestUser(client: Client, email: string): Promise<string> {
  const id = randomUUID();
  await client.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
  return id;
}
