# DECISIONS

Logg över icke-triviala vägval under Motspel-bygget. Kontext, alternativ, val, motiv — 3–6 rader per post. Nyast överst.

---

## #6 — organizations.csl_sector: applikationslagrets lista, ingen DB-enum

**Kontext:** Del 4.4 specificerar inte ett fast värdemängd för `csl_sector` (till skillnad från `csl_classification` som har en explicit `check in (...)`). Onboardingformuläret behöver ändå en konkret lista av branscher att visa i en dropdown.
**Alternativ:** (a) DB-nivå `check`-constraint med en hårdkodad enum, (b) fri text utan någon lista, (c) en applikationslagrets konstant-lista (`lib/organizations.ts`) som formuläret och valideringen delar, utan DB-constraint.
**Val:** (c).
**Motiv:** Sektorlistan (NIS2/CSL-inspirerad) är produktinnehåll som sannolikt justeras (fler/andra branscher) i takt med kundlärdomar, inte ett strukturellt databaskontrakt. Att låsa den i en DB-enum hade krävt en migration för varje justering. `BLOCKED_SECTOR`-konstanten i samma fil är det som verkligen måste hänga ihop med RLS-policyns `'energi'`-sträng (se #5).

---

## #5 — Energispärren: applikationslagrets vänliga fel + RLS som backstop, ingen tabell-CHECK

**Kontext:** `organizations.blocked_sector` är en genererad kolumn (`generated always as (csl_sector='energi') stored`) enligt Del 4.4 — inte en CHECK-constraint. DoD 0.3 kräver både att skapandet blockeras OCH att beskedet är vänligt.
**Alternativ:** (a) endast applikationslager (server action nekar innan databasen ens nås), (b) endast en hård `CHECK (csl_sector <> 'energi')` på tabellen, (c) applikationslager för UX + en RLS `WITH CHECK`-regel för `authenticated`-rollen som backstop (service_role opåverkad).
**Val:** (c).
**Motiv:** En ren tabell-CHECK hade gjort `blocked_sector`-kolumnen meningslös (alltid falsk för alla existerande rader) vilket motsäger att specen valde en genererad kolumn snarare än en CHECK. En RLS-regel skopad till `authenticated` ger samma skydd för den faktiska applikationsvägen men lämnar `blocked_sector` meningsfullt om `service_role` någon gång (t.ex. framtida adminverktyg eller dataimport) behöver skriva en rad som verkligen har `csl_sector='energi'` av observabilitetsskäl. Verifierat med både ett rent unit-test (applikationslagrets textsvar, ingen nätverksanrop) och ett RLS-test mot riktig Postgres (`tests/rls/organizations.test.ts`).

---

## #4 — RLS-testning: lokal Postgres + minimal auth-shim, inte full `supabase start`

**Kontext:** Docker och en lokal PostgreSQL 16-instans är tillgängliga i den här miljön, och Supabase CLI går att köra via `npx supabase`. `supabase start` ger en helt trogen lokal stack (Postgres+GoTrue+PostgREST+Storage+Realtime+Studio) men drar ~10 Docker-images.
**Alternativ:** (a) full `supabase start`-stack, (b) ren lokal Postgres + en handskriven `auth`-schema-shim (`auth.uid()`/`auth.users`) som replikerar exakt den mekanism Supabase själva använder (läsning av `request.jwt.claim.sub` via `current_setting`), (c) hoppa över RLS-verifiering helt och lita på manuell SQL-granskning.
**Val:** (b).
**Motiv:** (a) riskerar långa/opålitliga image-pullar i en sandboxad nätverksmiljö utan att ge någon extra RLS-korrekthetsgaranti utöver vad (b) redan ger — RLS är en ren Postgres-mekanism, oberoende av GoTrue/PostgREST som sitter framför den. (c) bryter mot loopens första princip (säkerhet/integritet före funktion) genom att lämna RLS overifierad. `tests/rls/local-auth-shim.sql`/`local-grants.sql` är tydligt märkta som lokal testinfrastruktur och återanvänds aldrig mot ett riktigt Supabase-projekt — `supabase/migrations/` rör aldrig vid `auth`-schemat.

---

## #3 — shadcn/ui-komponenter handskrivna, inte CLI-genererade

**Kontext:** `npx shadcn@latest add <component>` hämtar komponentkod från en nätverksregistry per anrop. `components.json` finns för framtida CLI-kompatibilitet.
**Alternativ:** (a) köra CLI:n för varje komponent, (b) handskriva samma standardmönster (Radix-primitiv + `class-variance-authority` + Tailwind) direkt, eftersom det är precis vad CLI:n annars hade genererat.
**Val:** (b) för de fem primitiver M0 behöver (button, input, label, card, select).
**Motiv:** Undviker nätverksberoende/flakighet för ett välkänt, deterministiskt kodmönster. Framtida komponenter kan läggas till via `npx shadcn@latest add` som vanligt — `components.json` är redan på plats för det.

---

## #2 — Supabase-projekt: avvakta provisionering, bygg mot migrations lokalt

**Kontext:** Ägarens Supabase-org (`hello@gustavhansson.com's Org`) har tre befintliga projekt (LeverantörsKoll, Sundvall IO, Sundvall intelligence), inget avsett för Motspel. Att skapa ett nytt molnprojekt (region eu-north-1 per spec) är en infrastrukturåtgärd med kostnadsimplikation.
**Alternativ:** (a) skapa nytt projekt automatiskt, (b) återanvända ett INACTIVE-projekt, (c) bygga migrations/kod klart och låta ägaren välja/provisionera senare.
**Val:** (c). Skriver komplett schema + RLS som versionerade migrations-filer (körbara via `supabase db push` eller MCP `apply_migration` när ett projekt utsetts), men provisionerar inget nytt betalt projekt och återanvänder inget av de tre existerande utan uttrycklig instruktion.
**Motiv:** Kostnads- och kontobeslut hör till affärskaraktären i 0.4, inte till tekniska implementationsval. Blockerar inte kodarbetet — bara live-deploy och `test:rls` mot en riktig molninstans (se STATUS.md, Blockeringar).

---

## #1 — Repo-strategi: ersätt Klarvis-scaffoldet med ett rent Next.js-bygge

**Kontext:** Branchen `claude/motspel-master-spec-build-pki7qe` ärvde sin historik från `claude/facilitator-os-mvp-gnLEe`, som innehåller "Klarvis" (f.d. FacilitatorOS) — ett orelaterat workshop-/omröstningsverktyg byggt med Vite + React Router. Motspel-specens teknikval är låst till Next.js 15 (App Router) och domänen (kris-simuleringsövningar) delar inget med Klarvis.
**Alternativ:** (a) ersätta Klarvis-koden med ett Next.js-bygge på denna branch, (b) bygga Motspel ovanpå Vite-stacken för att slippa migrera, (c) låta båda produkterna samexistera i samma repo, (d) pausa och fråga om detta är rätt repo.
**Val:** (a), efter bekräftelse från ägaren via fråga. Klarvis-koden tas bort på denna branch men finns kvar intakt i sin egen branch/historik — inget går förlorat.
**Motiv:** Specen anger stacken som "låst" (4.1) och 0.4 prioriterar specen över egen preferens. Att bygga en helt annan produktdomän ovanpå en Vite-SPA hade krävt att specens arkitektur (RSC, server-side AI-routes, App Router-baserad realtidsstruktur) böjdes i onödan. Konfirmerat med ägaren innan destruktiv åtgärd eftersom blastradien (radera ett fungerande scaffold) är stor.
