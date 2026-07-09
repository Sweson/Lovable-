import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { createTestUser, withSuperuser, withUser } from "./db";

// Verifies Del 4.5 / DoD 0.4: "användare A läser aldrig org B". Runs against
// the local throwaway database from scripts/test-db-reset.sh, exercising the
// real RLS policies in supabase/migrations/0001_init.sql.

let userA: string;
let userB: string;
let orgA: string;
let orgB: string;

beforeAll(async () => {
  await withSuperuser(async (db) => {
    userA = await createTestUser(db, "a@example.com");
    userB = await createTestUser(db, "b@example.com");

    const orgARow = await db.query(
      "insert into organizations (name, csl_sector) values ($1, $2) returning id",
      ["Org A", "tillverkning"],
    );
    orgA = orgARow.rows[0].id;
    await db.query("insert into memberships (org_id, user_id, role) values ($1, $2, 'admin')", [
      orgA,
      userA,
    ]);

    const orgBRow = await db.query(
      "insert into organizations (name, csl_sector) values ($1, $2) returning id",
      ["Org B", "handel"],
    );
    orgB = orgBRow.rows[0].id;
    await db.query("insert into memberships (org_id, user_id, role) values ($1, $2, 'admin')", [
      orgB,
      userB,
    ]);
  });
});

afterAll(async () => {
  await withSuperuser(async (db) => {
    await db.query("delete from organizations where id in ($1, $2)", [orgA, orgB]);
    await db.query("delete from auth.users where id in ($1, $2)", [userA, userB]);
  });
});

describe("organizations RLS", () => {
  it("user A can read their own org", async () => {
    const rows = await withUser(userA, async (db) => {
      const res = await db.query("select id from organizations where id = $1", [orgA]);
      return res.rows;
    });
    expect(rows).toHaveLength(1);
  });

  it("user A never sees org B, even by direct id lookup", async () => {
    const rows = await withUser(userA, async (db) => {
      const res = await db.query("select id from organizations where id = $1", [orgB]);
      return res.rows;
    });
    expect(rows).toHaveLength(0);
  });

  it("user A's unfiltered SELECT * only ever returns orgs they belong to", async () => {
    const rows = await withUser(userA, async (db) => {
      const res = await db.query("select id from organizations");
      return res.rows.map((r) => r.id);
    });
    expect(rows).toContain(orgA);
    expect(rows).not.toContain(orgB);
  });

  it("user A cannot read org B's memberships", async () => {
    const rows = await withUser(userA, async (db) => {
      const res = await db.query("select * from memberships where org_id = $1", [orgB]);
      return res.rows;
    });
    expect(rows).toHaveLength(0);
  });

  it("user A cannot update org B", async () => {
    const rows = await withUser(userA, async (db) => {
      const res = await db.query(
        "update organizations set name = 'hijacked' where id = $1 returning id",
        [orgB],
      );
      return res.rows;
    });
    expect(rows).toHaveLength(0);

    await withSuperuser(async (db) => {
      const res = await db.query("select name from organizations where id = $1", [orgB]);
      expect(res.rows[0].name).toBe("Org B");
    });
  });
});

describe("energy sector RLS backstop (DoD 0.3)", () => {
  it("blocks the authenticated role from creating an energy-sector org", async () => {
    await expect(
      withUser(userA, async (db) => {
        await db.query("insert into organizations (name, csl_sector) values ($1, 'energi')", [
          "Energibolaget",
        ]);
      }),
    ).rejects.toThrow(/row-level security/i);
  });

  it("still allows non-energy orgs to be created by an authenticated user", async () => {
    const newOrgId = randomUUID();
    await withUser(userA, async (db) => {
      await db.query("insert into organizations (id, name, csl_sector) values ($1, $2, $3)", [
        newOrgId,
        "Org C",
        "vard_omsorg",
      ]);
    });
    await withSuperuser(async (db) => {
      const res = await db.query("select id from organizations where id = $1", [newOrgId]);
      expect(res.rows).toHaveLength(1);
      await db.query("delete from organizations where id = $1", [newOrgId]);
    });
  });
});
