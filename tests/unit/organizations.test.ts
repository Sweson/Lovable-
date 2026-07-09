import { describe, expect, it } from "vitest";
import { BLOCKED_SECTOR, CSL_SECTORS } from "@/lib/organizations";

describe("organizations sector list", () => {
  it("includes an energy option so the onboarding block has something to catch", () => {
    expect(CSL_SECTORS.some((s) => s.value === BLOCKED_SECTOR)).toBe(true);
  });

  it("BLOCKED_SECTOR matches the value the RLS backstop checks (see 0001_init.sql)", () => {
    expect(BLOCKED_SECTOR).toBe("energi");
  });

  it("has no duplicate sector values", () => {
    const values = CSL_SECTORS.map((s) => s.value);
    expect(new Set(values).size).toBe(values.length);
  });
});
