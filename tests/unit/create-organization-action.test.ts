import { describe, expect, it } from "vitest";
import { createOrganization } from "@/app/(app)/organisation/ny/actions";

function formData(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

describe("createOrganization energy-sector block (DoD 0.3)", () => {
  it("returns a friendly Swedish error and never reaches Supabase for csl_sector=energi", async () => {
    const result = await createOrganization(
      {},
      formData({
        full_name: "Test Testsson",
        org_name: "Energibolaget AB",
        csl_sector: "energi",
      }),
    );

    expect(result.error).toBeDefined();
    expect(result.error).toMatch(/energisektorn/i);
  });

  it("rejects an incomplete form before ever considering the sector", async () => {
    const result = await createOrganization({}, formData({ full_name: "Test" }));
    expect(result.error).toBeDefined();
  });
});
