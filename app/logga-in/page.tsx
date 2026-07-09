"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { sendMagicLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(sendMagicLink, initialState);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Logga in på Motspel</CardTitle>
          <CardDescription>Vi skickar en inloggningslänk till din e-post.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">E-post</Label>
              <Input id="email" name="email" type="email" placeholder="namn@foretag.se" required />
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? "Skickar…" : "Skicka inloggningslänk"}
            </Button>
            {state.status === "sent" && (
              <p role="status" className="text-sm text-muted-foreground">
                {state.message}
              </p>
            )}
            {state.status === "error" && (
              <p role="alert" className="text-sm text-destructive">
                {state.message}
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
