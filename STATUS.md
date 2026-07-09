# STATUS

Källa till sanning för var Motspel-bygget står. Uppdateras varje loop-iteration enligt Del 0 i MOTSPEL_MASTER.md.

**Senast uppdaterad:** 2026-07-09
**Aktuell milstolpe:** M0 — Fundament

---

## Milstolpar

### M0 — Fundament
- [x] 0.1 Next.js+Supabase scaffold, CI grön (`npm run verify` — lint+typecheck+7 unit-test grönt; `.github/workflows/ci.yml` speglar samma steg + `test:rls` + `build` + `e2e`)
- [~] 0.2 Auth magic link; org-skapande med profil <5 min (e2e) — **delvis.** Kod klar (magic-link-inloggning, `/organisation/ny`-formulär, `/dashboard`), och Playwright verifierar de delar som inte kräver en levande backend (startsida → inloggningssida, formulärvalidering). Den fulla kedjan (riktig magic-link-leverans → session → org-skapande → dashboard) är INTE körd end-to-end — kräver ett provisionerat Supabase-projekt (se Blockeringar #1). Bockas av först när detta är verifierat på riktigt.
- [x] 0.3 Energispärr: org med csl_sector='energi' kan ej skapas, vänligt besked (test) — `tests/unit/create-organization-action.test.ts` (applikationslagrets vänliga svenska felmeddelande, ingen nätverksanrop) + `tests/rls/organizations.test.ts`/`create-organization.test.ts` (RLS-spärr som backstop mot direkt/RPC-insert), alla gröna mot riktig Postgres.
- [x] 0.4 RLS-grund: användare A läser aldrig org B (`test:rls`) — 9 tester gröna mot lokal Postgres med riktiga RLS-policyer (organisationsisolering, medlemskapsisolering, blockerad cross-org-update).
- [~] 0.5 Deploy till Vercel + STATUS.md/DECISIONS.md etablerade — STATUS.md/DECISIONS.md klara. Vercel-deploy återstår (se Blockeringar #2).

### M1 — Scenariopaket & designer
- [ ] 1.1 Zod-schema (5.1) + loader; `seed:validate` kör
- [ ] 1.2 Seeds: `geo/nasviken.geojson` (G01–G14), `npc/catalog.json`, globala prompter
- [ ] 1.3 Scenariopaket S03 + S01 som JSON ur Bilaga S, validerade
- [ ] 1.4 Designer-route: profil+paket → anpassad instans <60 s, schemavaliderad, redigerbar (test + e2e)
- [ ] 1.5 Övningsbestämmelser + Övningsledningsbestämmelser genereras som dokument

### M2a — Kanaler & signaler
- [ ] 2a.1 Lobby med rollkort (öppen/privat briefing), join via QR/PIN, presence
- [ ] 2a.2 Signalrutan (alla typer utom video/TTS), kvittens, "dela till lägesbild"
- [ ] 2a.3 RLS rolladressering: roll A ser aldrig roll B:s signaler/orderkanal (`test:rls`)
- [ ] 2a.4 Stabschatt + facilitatorpanel med MSEL-kö; scheduler levererar på tid
- [ ] 2a.5 S03 körbar t.o.m. MSEL end-to-end, 5 mobila deltagare, signal→skärm <1 s (e2e)

### M2b — Lägesbild, karta & world_state
- [ ] 2b.1 COP-layout (karta/händelser/resurser/beslutslogg) + spelklocka med tick
- [ ] 2b.2 Reducer + versionering + historik; `deriveLayers(state)`
- [ ] 2b.3 S08-geometri styrs av invallning_plats; S05-bränsle styr D3 (unit)
- [ ] 2b.4 Tidshopp med sammanfattningskort (S05) fungerar (e2e)
- [ ] 2b.5 Beslutslogg med grund; export

### M2c — Orgagenter, avdömning, regelmotor, motspel
- [ ] 2c.1 Orderkanal → orgagent-kvittens <5 s; vag order → exakt EN kontrollfråga (test)
- [ ] 2c.2 Adjudicator → förslag <20 s → facilitatorveto obligatoriskt → effekt efter fördröjning
- [ ] 2c.3 Regelmotor: S01 E1–E7 enhetstestade (trigg/ej trigg/idempotens); `rule_firings` loggas
- [ ] 2c.4 Motspels-AI genererar inspel som refererar faktiska beslut (golden-test)
- [ ] 2c.5 hidden_state + S06 dubbelspår: deltagar-payload bitidentisk oavsett sanning (`test:hidden`)
- [ ] 2c.6 S01 fullt körbar end-to-end (e2e)

### M3 — Utvärdering, AAR & Bevisvalv
- [ ] 3.1 Indikatormotor live (grön/gul/röd i observatörsvy); slutläge A/B/C vid slut
- [ ] 3.2 AAR-generator ur historik+firings+beslutslogg; gruppen validerar; <2 min
- [ ] 3.3 Rapport-PDF + efterlevnadsbevis-PDF (paragrafmappning, ledningsflagga, signaturfält)
- [ ] 3.4 Bevisvalv med status per regelkrav; S11-körning → bevis utan efterarbete (e2e)
- [ ] 3.5 S06-AAR med kontrafaktisk redovisning av andra spåret
- [ ] 3.6 Åtgärdslista med ägare/deadline; GDPR-radering inkl. PDF:er (test)

### M4 — Kommersialisering & härdning
- [ ] 4.1 Alla 12 scenariopaket seedade + validerade; S03/S01/S08/S05/S06 speltestade, övriga röktestade
- [ ] 4.2 Övning 0; Enkel övning-läget (projektor) fungerar helt utan deltagarenheter
- [ ] 4.3 Mediabibliotek: Riksnytt/Kvällsbladet/Puls-mallar + 10 kuraterade assets, allt ÖVNING-märkt
- [ ] 4.4 Stripe Bas/Pro med paketgränser; testköp/uppsägning grönt
- [ ] 4.5 Årsövningsplan + Resend-påminnelser + .ics
- [ ] 4.6 Lighthouse a11y ≥95 (join + körläge); i18n-struktur sv.json komplett
- [ ] 4.7 Guardrail-regressionen grön (`test:guardrails`); auditlogg-vy
- [ ] 4.8 ACCEPTANSTESTET 1.3 A1–A10 grönt → skriv SLUTRAPPORT.md

---

## Vad som är byggt (M0)

- **Next.js 15 App Router-scaffold**, TypeScript strict, Tailwind v4, handskrivna shadcn/ui-primitiver (button/input/label/card/select — se DECISIONS.md #3).
- **`supabase/migrations/0001_init.sql`** — hela datamodellen i Del 4.4 (28 tabeller), RLS aktiverat på allt, policyer för organizations/profiles/memberships fullt testade; policyer för scenario_packages/exercises/sessions/signals/orders/world_state/… skrivna enligt Del 4.5:s principer men ÄNNU EJ integrationstestade (de kräver deltagar-/rollmekanik som byggs i M2a–M2c; se respektive DoD-punkt för var de får sin egen `test:rls`-körning).
- **`create_organization_with_admin`-RPC:n** gör org+medlemskap+profilnamn atomärt i ett anrop.
- **Auth-flöde:** `/logga-in` (magic link) → `/auth/callback` → `/organisation/ny` (energispärr) eller `/dashboard`.
- **Lokal RLS-testinfrastruktur** (`tests/rls/local-auth-shim.sql`, `local-grants.sql`, `scripts/test-db-reset.sh`) — en trogen men minimal `auth.uid()`-shim ovanpå ren Postgres, INTE en fullständig `supabase start`-stack (se DECISIONS.md #4). Detta är vad `test:rls` kör mot, lokalt och i CI (Postgres-service-container).
- **CI** (`.github/workflows/ci.yml`): lint, typecheck, unit, RLS mot ephemeral Postgres, build, Playwright e2e. Varje enskilt steg är verifierat lokalt i den här iterationen; själva GitHub-körningen sker första gången vid push (ingen `act`/lokal GH Actions-runner i den här miljön).

## Blockeringar / öppna infrastrukturfrågor

1. **Supabase-projekt ej provisionerat.** Ingen levande Supabase-databas är kopplad till detta repo ännu. Tre INACTIVE/andra-produkters projekt finns i ägarens org (`hello@gustavhansson.com's Org`) men inget är avsett för Motspel. Att skapa ett nytt projekt har kostnadsimplikationer — beslutas ej av looparen själv (se DECISIONS.md #2). Blockerar: full auth+org-e2e (0.2), riktig deploy (0.5), och all M1+-funktionalitet som kräver en faktisk databas i drift.
2. **Vercel-deploy (DoD 0.5)** kräver ett Vercel-projekt kopplat till detta repo + miljövariabler. Ej konfigurerat i denna miljö.
3. **ANTHROPIC_API_KEY** saknas i denna miljö — AI-routes byggs med Zod-validering och graciös fallback, men går inte att verifiera mot en levande modell förrän nyckeln finns server-side.

## Nästa steg
M0 är kodklart och grönt på allt som går att verifiera utan provisionerad molninfrastruktur. Nästa loop-iteration: (a) invänta/få beslut om Supabase/Vercel-provisionering för att stänga 0.2/0.5 på riktigt, (b) under tiden, fortsätt till M1.1–1.3: Zod-schema för scenariopaket, seeds (geo/npc/prompter) ur Bilaga S, samt S03+S01 som validerad JSON — inget av detta är blockerat av saknad molninfrastruktur.
