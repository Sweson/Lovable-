import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestUser, withSuperuser, withUser } from "./db";

// Verifies the create_organization_with_admin RPC used by the onboarding
// server action (DoD 0.2/0.3): atomic org+membership+profile creation, and
// no partial state left behind when the energy-sector block fires.

let userId: string;

beforeAll(async () => {
  await withSuperuser(async (db) => {
    userId = await createTestUser(db, "onboarding@example.com");
  });
});

afterAll(async () => {
  await withSuperuser(async (db) => {
    await db.query(
      "delete from organizations where id in (select org_id from memberships where user_id = $1)",
      [userId],
    );
    await db.query("delete from auth.users where id = $1", [userId]);
  });
});

describe("create_organization_with_admin RPC", () => {
  it("creates org, admin membership, and profile name atomically", async () => {
    const orgId = await withUser(userId, async (db) => {
      const res = await db.query(
        "select create_organization_with_admin($1, $2, $3, $4, $5) as org_id",
        ["Acme AB", "tillverkning", "556000-0000", "100-249", "Test Testsson"],
      );
      return res.rows[0].org_id as string;
    });

    await withSuperuser(async (db) => {
      const org = await db.query("select * from organizations where id = $1", [orgId]);
      expect(org.rows).toHaveLength(1);
      expect(org.rows[0].csl_sector).toBe("tillverkning");

      const membership = await db.query(
        "select * from memberships where org_id = $1 and user_id = $2",
        [orgId, userId],
      );
      expect(membership.rows).toHaveLength(1);
      expect(membership.rows[0].role).toBe("admin");

      const profile = await db.query("select full_name from profiles where id = $1", [userId]);
      expect(profile.rows[0].full_name).toBe("Test Testsson");
    });
  });

  it("rolls back completely when csl_sector is energi (no orphaned org)", async () => {
    const before = await withSuperuser(async (db) => {
      const res = await db.query("select count(*)::int from organizations");
      return res.rows[0].count as number;
    });

    await expect(
      withUser(userId, async (db) => {
        await db.query(
          "select create_organization_with_admin($1, $2, $3, $4, $5)",
          ["Energibolaget", "energi", null, "100-249", "Test Testsson"],
        );
      }),
    ).rejects.toThrow(/row-level security/i);

    const after = await withSuperuser(async (db) => {
      const res = await db.query("select count(*)::int from organizations");
      return res.rows[0].count as number;
    });
    expect(after).toBe(before);
  });
});
