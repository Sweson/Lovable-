import { test, expect } from "@playwright/test";

// Covers the slice of DoD 0.2 (A1) that doesn't require a live Supabase
// backend: the public marketing + login pages render and behave correctly.
// The authenticated org-creation -> dashboard leg needs a real Supabase
// project (magic-link email delivery + session) and is not exercised here --
// see STATUS.md "Blockeringar".

test("landing page renders in Swedish with a call to action", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Öva krisledning/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Kom igång" })).toBeVisible();
});

test("landing page links to login", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Kom igång" }).click();
  await expect(page).toHaveURL(/\/logga-in$/);
  await expect(page.getByText(/Logga in på Motspel/i)).toBeVisible();
});

test("login form requires a well-formed email before it will submit", async ({ page }) => {
  await page.goto("/logga-in");
  const emailInput = page.getByLabel("E-post");
  await expect(emailInput).toHaveAttribute("required", "");
  await expect(emailInput).toHaveAttribute("type", "email");
});
