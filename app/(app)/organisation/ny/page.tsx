"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CSL_SECTORS, SIZE_BANDS } from "@/lib/organizations";
import { createOrganization, type CreateOrgState } from "./actions";

const initialState: CreateOrgState = {};

export default function NewOrganizationPage() {
  const [state, formAction, pending] = useActionState(createOrganization, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Välkommen till Motspel</CardTitle>
          <CardDescription>
            Skapa er organisation för att komma igång. Tar mindre än fem minuter.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="full_name">Ditt namn</Label>
              <Input id="full_name" name="full_name" required autoComplete="name" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="org_name">Organisationens namn</Label>
              <Input id="org_name" name="org_name" required />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="org_number">Organisationsnummer (valfritt)</Label>
              <Input id="org_number" name="org_number" placeholder="556000-0000" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="csl_sector">Bransch</Label>
              <Select name="csl_sector" required>
                <SelectTrigger id="csl_sector">
                  <SelectValue placeholder="Välj bransch" />
                </SelectTrigger>
                <SelectContent>
                  {CSL_SECTORS.map((sector) => (
                    <SelectItem key={sector.value} value={sector.value}>
                      {sector.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="size_band">Antal anställda</Label>
              <Select name="size_band">
                <SelectTrigger id="size_band">
                  <SelectValue placeholder="Välj storlek" />
                </SelectTrigger>
                <SelectContent>
                  {SIZE_BANDS.map((band) => (
                    <SelectItem key={band.value} value={band.value}>
                      {band.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={pending}>
              {pending ? "Skapar…" : "Skapa organisation"}
            </Button>

            {state.error && (
              <p role="alert" className="text-sm text-destructive">
                {state.error}
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
