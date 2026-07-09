"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BLOCKED_SECTOR } from "@/lib/organizations";

export type CreateOrgState = { error?: string };

export async function createOrganization(
  _prevState: CreateOrgState,
  formData: FormData,
): Promise<CreateOrgState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const orgName = String(formData.get("org_name") ?? "").trim();
  const orgNumber = String(formData.get("org_number") ?? "").trim() || null;
  const cslSector = String(formData.get("csl_sector") ?? "");
  const sizeBand = String(formData.get("size_band") ?? "") || null;

  if (!fullName || !orgName || !cslSector) {
    return { error: "Fyll i namn, organisation och bransch." };
  }

  // Friendly, application-layer block (Del 1.2 / DoD 0.3). The RLS policy on
  // organizations is a backstop of last resort, not the primary UX path.
  if (cslSector === BLOCKED_SECTOR) {
    return {
      error:
        "Motspel riktar sig i dagsläget inte till energisektorn (jäv mot ägarens anställning). " +
        "Hör gärna av dig om du vill veta mer om varför, eller om er verksamhet klassas annorlunda.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/logga-in");
  }

  const { error } = await supabase.rpc("create_organization_with_admin", {
    org_name: orgName,
    org_csl_sector: cslSector,
    org_number: orgNumber,
    org_size_band: sizeBand,
    admin_full_name: fullName,
  });

  if (error) {
    return { error: "Kunde inte skapa organisationen just nu. Försök igen om en stund." };
  }

  redirect("/dashboard");
}
