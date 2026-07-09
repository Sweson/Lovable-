"use server";

import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

export async function sendMagicLink(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    return { status: "error", message: "Ange en giltig e-postadress." };
  }

  const originHeader = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${originHeader}/auth/callback` },
  });

  if (error) {
    return { status: "error", message: "Kunde inte skicka länken just nu. Försök igen." };
  }

  return { status: "sent", message: `Vi har skickat en inloggningslänk till ${email}.` };
}
