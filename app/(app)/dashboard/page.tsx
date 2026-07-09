import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/logga-in");
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("role, organizations (id, name, csl_sector)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    redirect("/organisation/ny");
  }

  const org = membership.organizations as unknown as { id: string; name: string } | null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>{org?.name ?? "Din organisation"}</CardTitle>
          <CardDescription>
            Ni är igång. Övningar, scenariopaket och Bevisvalvet byggs ut i kommande
            milstolpar (se STATUS.md).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Inloggad som {user.email} · roll: {membership.role}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
