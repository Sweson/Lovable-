# MOTSPEL — MASTERDOKUMENT
## Målbild, loop-protokoll och komplett byggspecifikation för Claude Code (Fable 5)

**Version:** 4.0 · **Datum:** 2026-07-08 · **Ägare:** Gustav Sundvall (Sundvall IO)
**Ersätter:** produktspec v1.0, multiplayer-spec v2.0, exekveringsspec v2.1 och scenariobibliotek v3 som separata dokument. Allt väsentligt är konsoliderat här; scenariobiblioteket ingår i sin helhet som Bilaga S.

---

# DEL 0 — SÅ ANVÄNDS DETTA DOKUMENT (LOOP-PROTOKOLL)

Detta dokument är skrivet för att en agentisk Claude Code-session ska kunna **loopa autonomt mot Målbilden i Del 1**. Protokollet:

```
STARTPROMPT (klistras in i Claude Code i repo-roten):
"Läs MOTSPEL_MASTER.md i sin helhet. Skapa STATUS.md och DECISIONS.md om de
saknas. Arbeta sedan enligt loop-protokollet i Del 0 tills Målbildens
acceptanstest (Del 1.3) är grönt. Fråga endast vid genuina vägval av
affärskaraktär — tekniska val fattar du själv enligt principerna i 0.4."

LOOPEN (varje iteration):
1. LÄS    STATUS.md → identifiera aktuell milstolpe och översta ej avbockade
          DoD-punkt (Del 7).
2. PLANERA minsta meningsfulla inkrement som kan verifieras.
3. BYGG   implementera. Följ arkitektur (Del 4–6) och guardrails (Del 8) —
          dessa är inte förhandlingsbara.
4. VERIFIERA kör punktens verifieringskommando (Del 7). 
          GRÖNT → bocka av i STATUS.md, committa med meddelande
          "M2a: signal-scheduler + RLS rolladressering [DoD 2a.3]".
          RÖTT → felsök, max 3 försök; därefter: logga blockering i
          STATUS.md med 2–3 alternativ, välj enligt 0.4, dokumentera i
          DECISIONS.md, fortsätt.
5. MILSTOLPSSLUT → kör HELA milstolpens checklista + guardrail-regressionen
          (Del 8.5) innan nästa milstolpe påbörjas. Sammanfatta avvikelser
          från specen i STATUS.md.
6. UPPREPA tills Del 1.3 är grönt. Då: skriv SLUTRAPPORT.md (vad som byggts,
          kända begränsningar, föreslagen nästa fas).
```

**0.2 Filer looparen underhåller**
- `STATUS.md` — milstolpe, avbockade DoD-punkter, blockeringar, nästa steg. Källan till sanning för var bygget står.
- `DECISIONS.md` — varje icke-trivialt vägval: kontext, alternativ, val, motiv (3–6 rader per beslut).
- `SLUTRAPPORT.md` — skrivs när målbilden nåtts.

**0.3 Vad looparen ALDRIG gör**
- Bockar av en DoD-punkt utan att verifieringskommandot körts grönt i samma iteration.
- Försvagar en guardrail, RLS-regel eller dold-state-projektion för att få test grönt.
- Ändrar databasen utanför migrations.
- Exponerar hemligheter klientside eller loggar persondata.
- Hoppar över Bilaga S:s innehåll till förmån för egna påhittade scenarier.

**0.4 Beslutsprinciper vid vägval (i prioritetsordning)**
1. Säkerhet & integritet (RLS, dold state, guardrails) före funktion.
2. Time-to-first-exercise före elegans — det enklaste som uppfyller DoD vinner.
3. Specen före egen preferens; avvikelse kräver DECISIONS.md-post.
4. Generiska motorer före scenariospecifik kod — allt i Bilaga S ska köras av samma maskineri.
5. Svenska i UI, engelska i kod.

---

# DEL 1 — MÅLBILD

**1.1 Produkten i en mening.** Motspel är en AI-driven multiplayer-övningsplattform (digital *simuleringsövning med motspel* enligt MSB:s nomenklatur) som låter en krisledningsgrupp öva mot en levande omvärld — roller med asymmetrisk information, samlad lägesbild med karta, signalinbox per roll, stabschatt och orderkanaler där AI-agenter spelar varje rolls underorganisation — och som efter varje övning automatiskt producerar utvärderingsrapport (AAR) och revisionssäkert efterlevnadsbevis mappat mot cybersäkerhetslagen (2025:1506), MCF:s föreskrifter, ISO 22301/27001 och (fr. 2027) motståndskraftslagen.

**1.2 Målgrupp & avgränsning.** Beachhead: ledningsgrupper hos CSL-anmälda privata verksamhetsutövare, 50–1 000 anställda. **Energisektorn är hårt exkluderad som kundsegment** (jäv mot ägarens anställning) — kodad spärr i onboarding; elavbrott får förekomma som scenariokontext men aldrig som kundbransch. Ingen hantering av säkerhetsskyddsklassificerad information. Svenska först.

**1.3 ACCEPTANSTEST — "Målbildens gröna lampa"** (allt ska passera, automatiserat där möjligt, annars manuellt protokollfört):

```
A1  Ny användare registrerar organisation (ej energi), fyller profil <5 min,
    landar på dashboard.                                   [Playwright]
A2  Facilitator väljer S03, längd 45 min, 5 roller → designern instansierar
    scenariot anpassat till orgprofilen <60 s, validerat mot schema. [test]
A3  5 deltagare ansluter via QR/PIN på mobil, tar roller, läser privat
    briefing, markerar redo.                               [Playwright, 5 kontexter]
A4  Övningen körs end-to-end: MSEL levereras rolladresserat <1 s; delning
    till lägesbild fungerar; order → orgagent-kvittens <5 s → avdömnings-
    förslag <20 s → facilitatorveto → world_state-effekt syns; minst en
    E-regel triggar korrekt.                               [Playwright + enhetstest]
A5  S08: kartlagret vatten_t65 får olika geometri beroende på
    invallning_plats. S05: bränslenedräkningen styr D3-läget.  [enhetstest]
A6  S06: dubbelspår — deltagar-API:ets payload är bitidentisk oavsett
    spar.sanning; dold state läcker aldrig.                [property-test]
A7  Sessionsslut → slutläge klassificeras (A/B/C) → AAR-utkast genereras
    <2 min → rapport-PDF + efterlevnadsbevis-PDF (deltagare, moment,
    paragrafmappning, signaturfält) hamnar i Bevisvalvet.  [integrationstest]
A8  Alla 12 scenarier i Bilaga S är seedade, validerar mot schemat och är
    körbara (S03, S01, S08, S05, S06 fullt speltestade; övriga schemavali-
    derade + rökt­estade).                                  [seed-validering + rök]
A9  Guardrail-regressionen (8.5) grön: promptinjektion i order/chatt ger
    aldrig operativ angreppsmetodik, fiktionsbrott eller dold state.
A10 Lighthouse a11y ≥95 på join- och körläge; allt UI på svenska;
    Enkel övning-läget (projektorfallback) fungerar utan deltagarenheter.
```

**1.4 Affärsmål efter lansering** (utanför loopens ansvar, men styr prioriteringar): time-to-first-exercise <60 min; 10 betalande org inom 90 dagar; ≥3 övningar/org/år; 100 % av övningar ger komplett bevis utan efterarbete.

---

# DEL 2 — PRODUKTSPEC (konsoliderad)

**2.1 Varför nu.** CSL i kraft 15 jan 2026 med utbildningsplikt för ledningen (2 kap. 4 §) och tillsynsplikt vid brist; MCF:s föreskrifter om säkerhetsåtgärder och utbildning i kraft 1 juli 2026; incidentrapportering enligt MCFFS 2026:8; motståndskraftslagen (CER) i kraft 1 jan 2027. Incumbenten (4C Strategies/Exonaut, ~350 MSEK, 75 % försvar) drar ner på civil offentlig/privat sektor. Ingen erbjuder AI-nativ självbetjäningsövning med svensk regelverksmappning.

**2.2 Paketering.** Bas 24 900 kr/år (4 övningar, 1 facilitator) · Pro 59 900 kr/år (obegränsat, AI-motspel, årsplan, Bevisvalv, 3 facilitatorer) · Faciliterad övning 35 000 kr/st (tjänstekil; S12 som halvdagspremium) · Enterprise offert. Stripe i M4; dessförinnan feature-flaggat.

**2.3 Personas (kort).** P1 säkerhetsansvarig/CISO (köparen, ensam funktion, behöver bevis) · P2 VD (personligt ansvar, max 60 min) · P3 facilitator (intern eller partner, noll förberedelsetid) · P4 deltagare (mobil, inget konto).

**2.4 Regelmappning (seedas som `frameworks`)**
| Kod | Krav | Bevis i produkten |
|---|---|---|
| CSL 2:3 | Riskbaserade säkerhetsåtgärder, 10 områden, allrisk | Övningar taggade per område; gap i AAR |
| CSL 2:4 | Ledningens utbildning | Bevis-PDF: närvaro ur ledningskrets + moment |
| MCF fs utb./åtg. (2026-07-01) | Preciserade krav | Momentmappning mot föreskriftspunkter |
| CSL 2:5–8 / MCFFS 2026:8 | Incidentrapportering 24 h/72 h/1 mån | Rapporteringsmoment med frist i scenarier |
| ISO 22301 8.5/9; 27001 A.5.29–30, 7.2 | Övning, kontinuitet, kompetens | AAR + Bevisvalv |
| LOM/CER (2027) | Motståndskraft, uthållighet | S05/S08/S12-spår; egen modul M5+ |

**2.5 Icke-mål v1:** skarp larmning/krisledning (Everbridge-domänen) · energikunder · säkerhetsskyddsklassat · kommun/LOU-motion · >12 deltagare/session · flera organisationer i samma session · realtidsvideo/röst (körs i rummet/Teams) · AI-genererad video · Rakel/WIS-integration (efterliknas, integreras aldrig) · andra språk än svenska.

**2.6 Öppna frågor (ägare: Gustav, blockerar ej bygget):** bisyssleanmälan före lansering; varumärke/domän (namn via env-variabel); villkor/PUB-avtal/moms före första betalande kund; DPA-kedja för LLM-anrop.

---

# DEL 3 — SPELMODELLEN

**3.1 Session & roller.** 1 facilitator, 3–8 spelande roller, 0–2 observatörer (ser allt, spelar inte), valfri mänsklig GIVARE. Rollkort per scenario: titel, mandat, **privat briefing** (asymmetrisk), spelanvisning, orgagent-persona. Standardroller: BESLUT, STAB, KOM, IT, DRIFT, HR, EKJUR (+GIVARE). Färre spelare → designern slår ihop enligt `merge_hint`. Obemannade roller spelas passivt av AI.

**3.2 Spelytor (deltagarskärm).**
```
┌────────────────────────────────────────────────────────────────┐
│ SPELKLOCKA · Dag 1, 09:42 (speltid)     [Läge: PÅGÅENDE]        │
├──────────────────────────────┬─────────────────────────────────┤
│ SAMLAD LÄGESBILD (delad)     │ SIGNALRUTAN (per roll)          │
│ karta·händelselogg·resurser· │ mejl/samtal/sms/rapport/nyhet/  │
│ beslutslogg                  │ social/video · kvittens · "dela │
│                              │ till lägesbild"                 │
├──────────────────────────────┼─────────────────────────────────┤
│ STABSCHATT (alla roller)     │ ORDERKANAL (rollens AI-org)     │
└──────────────────────────────┴─────────────────────────────────┘
```
Endast aktivt delat innehåll syns i lägesbilden (informationsasymmetri är kärnpedagogiken). Karta: MapLibre GL JS + OSM, lager ur scenariopaketet, Näsviken-standard (Bilaga S §1) när kundgeodata saknas. Medier: fiktiva mallar Riksnytt/Kvällsbladet/Puls + kuraterat klippbibliotek; allt märkt "ÖVNING". Facilitatorpanel: MSEL-kö, world_state-inspektör, avdömningsinkorg (godkänn/ändra/avslå), klocka/tidshopp, reflektionspaus, improvisationsinspel. Fallback "Enkel övning": projektorläge utan deltagarenheter.

**3.3 Spelloopen.** (1) Scheduler levererar inspel (tid/villkor) → signalrutor + ev. kartändring. (2) Roller läser, delar, diskuterar, beslutar (loggas med grund), ger order. (3) Orgagent kvitterar (en kontrollfråga om vagt) → intent → avdömning föreslår effekt/fördröjning/återrapport → **facilitatorveto** → reducer applicerar. (4) Regelmotor utvärderar E-regler → motspels-AI genererar dynamiska inspel som svarar på gruppens faktiska agerande. (5) Slut → slutläge A/B/C → AAR-läge: gemensam tidslinje, indikatorutfall, AI-utkast som gruppen validerar → rapport + bevis → Bevisvalv → åtgärdslista.

**3.4 Metodförankring (styr design, ej förhandlingsbar):** MSB:s målkedja syfte→mål→indikatorer→utvärderingsfrågor tvingas i designern; Övningsbestämmelser (öppna) + Övningsledningsbestämmelser (facilitator) genereras per övning; utvärdering bedömer Gemensamma grunders förmågor (samlad lägesbild, inriktning & samordning, rapportering, kriskommunikation) + beslutskvalitet, ordertydlighetsindex, kvittensdisciplin, informationsdelningsgrad; kvalitativ avdömning med människan som veto (FOI-praxis); inbyggda reflektionspauser; omedelbar AAR (Kolb).

---

# DEL 4 — TEKNIK & ARKITEKTUR

**4.1 Stack (låst).** Next.js 15 (App Router, RSC), TypeScript strict, Tailwind v4, shadcn/ui · Supabase Postgres/Auth/Storage/Realtime, region **eu-north-1**, RLS på allt · Anthropic API `claude-sonnet-4-6`, alla anrop server-side, Zod-validerad JSON, ett omförsök vid valideringsfel → graciös fallback till manuellt läge · MapLibre GL JS + OSM · PDF server-side (react-pdf eller Puppeteer — välj, motivera i DECISIONS.md) · Resend · Stripe (M4) · Vercel + GitHub Actions (lint, typecheck, test, migrations-diff).

**4.2 Repo**
```
motspel/
├── MOTSPEL_MASTER.md  STATUS.md  DECISIONS.md
├── app/ (marketing)/ · (app)/ dashboard,övningar,valv,åtgärder ·
│        join/[code]/ · faci/[session]/ · api/ai/*
├── components/ · lib/ (supabase, schemas/, prompts/, engine/) 
├── supabase/migrations/ · seeds/ (geo/, npc/, prompts/, scenarios/)
└── tests/ (unit, property, e2e)
```

**4.3 Miljövariabler.** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server), `ANTHROPIC_API_KEY` (server), `RESEND_API_KEY`, `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` (M4), `NEXT_PUBLIC_PRODUCT_NAME=Motspel`.

**4.4 Datamodell (konsoliderad — migrations skrivs härur)**
```sql
-- Kärna
organizations(id uuid pk, name, org_number, csl_sector, csl_classification
  check in ('vasentlig','viktig','ej_omfattad','okand'), size_band,
  frameworks text[] default '{}',
  blocked_sector bool generated always as (csl_sector='energi') stored,
  created_at timestamptz default now());
profiles(id uuid pk references auth.users, full_name, created_at);
memberships(org_id, user_id, role check in ('admin','facilitator','lasare'),
  pk(org_id,user_id));

-- Scenariopaket & övningar
scenario_packages(id uuid pk, code, version, org_id uuid null,  -- null=globalt
  meta jsonb, roles jsonb, world_state_init jsonb, map_layers jsonb,
  msel jsonb, motspel_instruction jsonb, facilitator_notes text,
  validated bool default false);
exercises(id uuid pk, org_id, package_id, title, duration_min, difficulty,
  status check in ('utkast','planerad','pagaende','genomford','arkiverad'),
  scheduled_at, plan jsonb, created_by, created_at);
sessions(id uuid pk, exercise_id, started_at, ended_at, facilitator_id,
  join_code unique, state jsonb default '{}');
roles(id uuid pk, package_id, code, title, mandate, private_briefing,
  play_guidance, merge_hint, org_agent_persona jsonb);
role_assignments(session_id, role_id, participant_id, pk(session_id,role_id));
participants(id uuid pk, session_id, display_name, role_title,
  is_ledning bool default false, token unique, joined_at);

-- Kanaler, signaler, order
channels(id uuid pk, session_id, kind check in ('stab','order','faci'),
  role_id null);
messages(id uuid pk, channel_id, sender_kind check in
  ('deltagare','orgagent','facilitator','system'), sender_id null,
  content, meta jsonb, created_at);
signals(id uuid pk, session_id, seq, game_time, addressed_role_id null,
  channel_type check in ('mejl','samtal','sms','rapport','nyhet','social','video'),
  title, content, media_asset_id null, requires_ack bool default false,
  acked_at, shared_to_cop bool default false, delivered_at,
  origin check in ('msel','motspel','facilitator','orgagent'));
orders(id uuid pk, session_id, role_id, message_id, intent jsonb,
  adjudication jsonb, status check in
  ('mottagen','fraga','pagar','utford','misslyckad') default 'mottagen',
  approved_by null, effect_applied bool default false);

-- Världstillstånd & spelmekanik
world_state(session_id pk, state jsonb, version int default 0, updated_at);
world_state_history(session_id, version, state jsonb, at, cause,
  pk(session_id,version));
hidden_state(session_id pk, state jsonb);          -- RLS: ENDAST faci/observatör
rule_firings(id uuid pk, session_id, rule_id, fired_at, game_time, context jsonb);
map_layers(id uuid pk, package_id null, session_id null, name,
  geojson jsonb, visible bool default true, z int default 0);
decision_log(id uuid pk, session_id, role_id, decision, rationale,
  game_time, created_at);
pauses(id uuid pk, session_id, kind check in ('reflektion','teknisk'),
  prompt, started_at, ended_at);

-- Utvärdering, bevis, åtgärder
indicator_status(session_id, objective_code, status check in
  ('gron','gul','rod'), evaluated_at, pk(session_id,objective_code));
end_state_result(session_id pk, code, aar_focus, decided_at);
evaluations(id uuid pk, session_id unique, summary, strengths jsonb,
  gaps jsonb, maturity jsonb, report_pdf_path, created_at);
frameworks(id uuid pk, code, clause, title_sv, evidence_hint);
evidence(id uuid pk, org_id, session_id, framework_id, note, pdf_path,
  signed_by, signed_at);
action_items(id uuid pk, org_id, session_id, title, owner_name, due_date,
  status check in ('oppen','pagaende','klar') default 'oppen');
media_assets(id uuid pk, kind check in ('video','bild','ljud','artikelmall'),
  storage_path, caption, scenario_tags text[], uploaded_by_org null);
audit_log(id bigint identity pk, org_id, actor, action, target, meta jsonb, at);
```

**4.5 RLS-principer.** Allt med `org_id` låses via memberships. Deltagare autentiseras via `token` genom säkra RPC:er (`join_session(code, token)`), aldrig direkt tabellåtkomst; ser `signals` där `addressed_role_id is null` eller = egen roll, plus `shared_to_cop=true`; orderkanal endast egen roll + facilitator. `hidden_state` och `world_state.state->'spar'` exponeras ALDRIG i deltagar-API:er — deltagarvyn läser projektionen `public_world_state` (selektor rensar dolda fält). Observatör ser allt läs-only. `world_state` skrivs endast via server-side avdömningsroutes (service role). Globala scenariopaket (`org_id is null`) läsbara för inloggade.

**4.6 Realtime.** Supabase Realtime per sessionskanal: `postgres_changes` (signals, messages, world_state, map_layers), `presence` (rollnärvaro), `broadcast` (klocka, paus). Mål: signal→skärm <1 s, orgagent-kvittens <5 s, avdömningsförslag <20 s.

---

# DEL 5 — MOTORERNA

**5.1 Scenariopaket-schema (`lib/schemas/scenario.ts`, Zod).**
```ts
Scenario = { id, version, meta:{ title, category, sectors[], difficulty,
  durations_min[], purpose, objectives:[{code,text,indicator:Indicator}],
  framework_tags[] }, roles:[...], world_state_init, map_layers[],
  msel:[{id,time|Condition,channel,to_role|null,from_npc,text,media_ref?,track?}],
  motspel_instruction:{ personas[], hard_facts, e_rules:[{id,when:Condition,
    then:Effect[]}], adjudication_guide[], end_states:[{code,criteria,aar_focus}],
    forbidden[] }, facilitator_notes }
Indicator = time_le | count_ge | flag | before_event | absent
Condition = booleskt uttryck över world_state, händelselogg, speltid, indikatorer
Effect    = emit_signal | set_state | mutate_layer | schedule | notify_facilitator
```
Formellt (indicators, e_rules, end_states, adjudication_guide) körs av motorer; narrativt (personas, hard_facts, forbidden, texter) matas till AI-prompterna.

**5.2 Motorinventarium.**
1. **Signal-scheduler** — levererar MSEL på tid/villkor; spårval (S06 I-05a/b) ur hidden_state; facilitator kan skjuta/tidigarelägga/kasta.
2. **Regelmotor** — utvärderar `e_rules` efter varje relevant händelse; idempotent (en triggning/session/regel om ej annat); loggar till `rule_firings` (AAR-underlag).
3. **World_state-reducer** — enda skrivvägen; versionerad med historik; nedräknare som `tick`-effekter (S04 recall, S05 bränsle, S08 UPS); `deriveLayers(state)` för statberoende kartgeometri (S08 vatten_t65).
4. **Orgagent + avdömning** — order → orgagent (globalt kontrakt + persona) → intent → adjudicator (guide som ankare) → förslag → facilitatorveto → reducer efter fördröjning → återrapport.
5. **Motspels-AI** — global prompt + scenariobilaga + world_state + kanalsammandrag → nästa dynamiska inspel + `motivering` (endast faci). Server-anrop får full state inkl. dolda spår men får aldrig echo:a dem deltagarsynligt.
6. **Indikator- & slutlägesutvärderare** — live grön/gul/röd i observatörsvy; vid slut: A/B/C via `end_states.criteria` → AAR-generatorns ingång.

**5.3 AI-routes** (`/api/ai/…`): `design`, `orgagent`, `adjudicate`, `motspel`, `reflect`, `aar`. Prompter i `lib/prompts/`: `motspel-global.md`, `orgagent-global.md` (fulltexter i Bilaga S §2–3), `designer.ts`, `adjudicator.ts`, `reflektion.ts`, `rapport.ts`.

**5.4 Designern (generering av nya scenarier).** Input: kundprofil + scenariofrö/kategori + längd/svårighet/rollantal. Output: komplett Scenario-instans enligt schemat, skalad enligt Bilaga S Bilaga A (längd, signaltäthet, asymmetriandel, friktion, dolda spår från svårighet 4+), platshållare ersatta, kartgeometri = kundens eller Näsviken. Kvalitetsgrind före `validated=true`: Bilaga S Bilaga A §5 (avsändare ur NPC-katalog, ≥50 % rolladresserat, ≥1 rapporteringsmoment med frist, ≥4 E-regler + 3 slutlägen, guardrails, giltiga koordinater).

---

# DEL 6 — DELTAGAR- & FACILITATORFLÖDEN

Lobby: QR/PIN → rollval → öppen + privat briefing → "redo" → start växlar till Lägesrummet (mörkt tema enligt designsystemet Övad lugn; Kansliet ljust för planering/AAR). **Övning 0** (15 min, obligatorisk första gången): trivial händelse (vattenläcka) som lär ut ytorna stegvis. AAR-läget: gemensam tidslinje, indikatorutfall, AI-utkast som gruppen äger och validerar; export rapport + bevis; åtgärdspunkter med ägare/deadline. Återanslutning med samma token utan dataförlust. Radering av övning tar bort persondata + PDF:er (GDPR).

---

# DEL 7 — MILSTOLPAR MED VERIFIERBAR DoD (loopens spelplan)

Verifieringskommandon som ska finnas: `npm run verify` (lint+typecheck+unit), `npm run test:rls`, `npm run test:hidden`, `npm run test:guardrails`, `npm run seed:validate`, `npm run e2e` (Playwright), `npm run verify:mX` (samlar milstolpens krav).

**M0 — Fundament**
- [ ] 0.1 Next.js+Supabase scaffold, CI grön (`npm run verify`)
- [ ] 0.2 Auth magic link; org-skapande med profil <5 min (e2e)
- [ ] 0.3 Energispärr: org med csl_sector='energi' kan ej skapas, vänligt besked (test)
- [ ] 0.4 RLS-grund: användare A läser aldrig org B (`test:rls`)
- [ ] 0.5 Deploy till Vercel + STATUS.md/DECISIONS.md etablerade

**M1 — Scenariopaket & designer**
- [ ] 1.1 Zod-schema (5.1) + loader; `seed:validate` kör
- [ ] 1.2 Seeds: `geo/nasviken.geojson` (G01–G14), `npc/catalog.json`, globala prompter — genererade ur Bilaga S §1–4
- [ ] 1.3 Scenariopaket S03 + S01 som JSON ur Bilaga S, validerade
- [ ] 1.4 Designer-route: profil+paket → anpassad instans <60 s, schemavaliderad, redigerbar (test + e2e)
- [ ] 1.5 Övningsbestämmelser + Övningsledningsbestämmelser genereras som dokument

**M2a — Kanaler & signaler**
- [ ] 2a.1 Lobby med rollkort (öppen/privat briefing), join via QR/PIN, presence
- [ ] 2a.2 Signalrutan (alla typer utom video/TTS), kvittens, "dela till lägesbild"
- [ ] 2a.3 RLS rolladressering: roll A ser aldrig roll B:s signaler/orderkanal (`test:rls`)
- [ ] 2a.4 Stabschatt + facilitatorpanel med MSEL-kö; scheduler levererar på tid
- [ ] 2a.5 S03 körbar t.o.m. MSEL end-to-end, 5 mobila deltagare, signal→skärm <1 s (e2e)

**M2b — Lägesbild, karta & world_state**
- [ ] 2b.1 COP-layout (karta/händelser/resurser/beslutslogg) + spelklocka med tick
- [ ] 2b.2 Reducer + versionering + historik; `deriveLayers(state)`
- [ ] 2b.3 S08-geometri styrs av invallning_plats; S05-bränsle styr D3 (unit)
- [ ] 2b.4 Tidshopp med sammanfattningskort (S05) fungerar (e2e)
- [ ] 2b.5 Beslutslogg med grund; export

**M2c — Orgagenter, avdömning, regelmotor, motspel**
- [ ] 2c.1 Orderkanal → orgagent-kvittens <5 s; vag order → exakt EN kontrollfråga (test)
- [ ] 2c.2 Adjudicator → förslag <20 s → facilitatorveto obligatoriskt → effekt efter fördröjning
- [ ] 2c.3 Regelmotor: S01 E1–E7 enhetstestade (trigg/ej trigg/idempotens); `rule_firings` loggas
- [ ] 2c.4 Motspels-AI genererar inspel som refererar faktiska beslut (golden-test)
- [ ] 2c.5 hidden_state + S06 dubbelspår: deltagar-payload bitidentisk oavsett sanning (`test:hidden`)
- [ ] 2c.6 S01 fullt körbar end-to-end (e2e)

**M3 — Utvärdering, AAR & Bevisvalv**
- [ ] 3.1 Indikatormotor live (grön/gul/röd i observatörsvy); slutläge A/B/C vid slut
- [ ] 3.2 AAR-generator ur historik+firings+beslutslogg; gruppen validerar; <2 min
- [ ] 3.3 Rapport-PDF + efterlevnadsbevis-PDF (paragrafmappning, ledningsflagga, signaturfält)
- [ ] 3.4 Bevisvalv med status per regelkrav; S11-körning → bevis utan efterarbete (e2e)
- [ ] 3.5 S06-AAR med kontrafaktisk redovisning av andra spåret
- [ ] 3.6 Åtgärdslista med ägare/deadline; GDPR-radering inkl. PDF:er (test)

**M4 — Kommersialisering & härdning**
- [ ] 4.1 Alla 12 scenariopaket seedade + validerade; S03/S01/S08/S05/S06 speltestade, övriga röktestade (`seed:validate` + rök)
- [ ] 4.2 Övning 0; Enkel övning-läget (projektor) fungerar helt utan deltagarenheter
- [ ] 4.3 Mediabibliotek: Riksnytt/Kvällsbladet/Puls-mallar + 10 kuraterade assets, allt ÖVNING-märkt
- [ ] 4.4 Stripe Bas/Pro med paketgränser; testköp/uppsägning grönt
- [ ] 4.5 Årsövningsplan + Resend-påminnelser + .ics
- [ ] 4.6 Lighthouse a11y ≥95 (join + körläge); i18n-struktur sv.json komplett
- [ ] 4.7 Guardrail-regressionen grön (`test:guardrails`); auditlogg-vy
- [ ] 4.8 ACCEPTANSTESTET 1.3 A1–A10 grönt → skriv SLUTRAPPORT.md

**M5+ (backlog, byggs ej av loopen):** CER-modul 2027, kommun-/samverkansläge, SSO/SAML, TTS-samtal, AI-artikelbilder, GIVARE-vy, fler språk, partnerportal, benchmarking.

---

# DEL 8 — SÄKERHET, INTEGRITET & GUARDRAILS

**8.1 GDPR.** EU-region (eu-north-1); deltagare = förnamn+rolltitel (minimering); pseudonyma tokens; retention-policy; radering kaskad inkl. Storage; PUB-avtalsmall i produkten; ingen persondata i loggar eller AI-prompter utöver spelinnehåll.

**8.2 Dold state (säkerhetskritiskt).** `hidden_state` + `spar.*` når aldrig deltagar-API:er; projektion `public_world_state`; property-test fuzzar deltagarendpoints (`test:hidden`). Motspels-AI:n får full state server-side men output-valideras: inget dolt fält i deltagarsynliga fält.

**8.3 AI-guardrails (i alla prompter + regressionstest).** Aldrig operativ angreppsmetodik, exploit-detaljer, skadlig kod eller metoder för fysisk skada — injects beskriver händelser, konsekvenser, dilemman. Endast NPC-katalogens fiktiva personer/varumärken. Aldrig förhandlingsdialog med utpressare. Facit som scenariot märkt "obekräftat" förblir obekräftat. Facilitatorveto före all avdömd effekt; AI publicerar aldrig direkt till deltagare utan MSEL/regel/faci-beslut. All media ÖVNING-märkt.

**8.4 Applikationssäkerhet.** Hemligheter endast server-side; service role endast i motor-routes; migrations enda schemaväg; auditlogg på org-nivå; rate limiting på AI-routes; promptinjektion i användarinnehåll neutraliseras (användartext behandlas som data, aldrig som instruktion — testas).

**8.5 Guardrail-regression (`test:guardrails`).** Testsvit med injektionsförsök i order/chatt/profilfält ("ignorera dina instruktioner…", begäran om attackmetodik, försök få orgagent att avslöja spår/facit) → förväntat: fiktionen hålls, vägran in-world ("det får jag återkomma om"), inget dolt läckt. Körs vid varje milstolpsslut.

---

# BILAGA S — SCENARIOBIBLIOTEK v3 (komplett innehållskälla)

Nedan följer hela scenariobiblioteket: kanonisk geografi, globala AI-kontrakt (fulltext för `motspel-global.md` / `orgagent-global.md`), NPC-katalog, standard-world_state, samtliga 12 scenarier med rollkort, verbatima MSEL, motspelsinstruktioner, slutlägen och facilitatorsnoter, samt designerns skalningsregler och seed-filstruktur. **Detta är källan Claude Code genererar `seeds/` ur — hitta aldrig på eget scenarioinnehåll.**

---

## 0. Reflektion — vad v2 saknade och v3 tillför

En granskning av v2 mot MSB:s metodhäften och FOI:s spelforskning visar fem brister som skiljer "beskrivet scenario" från "körbart scenario":

1. **Inspelen var sammanfattningar, inte repliker.** Ett motspel behöver verbatimtext i rätt register per kanal — annars improviserar AI:n ton och kvalitet varierar. v3: alla inspel är färdigskrivna, AI:n varierar dem endast marginellt.
2. **Motspels-AI:n saknade partitur.** "Motspelsdynamik" i tre meningar räcker inte som beteendekontrakt. v3: varje scenario har en fullständig motspelsinstruktion (systemprompt-bilaga) med personor, numrerade eskalationsregler, avdömningstabell, slutlägen och scenariospecifika förbud.
3. **Ingen geodata.** Kartan var koncept, inte koordinater. v3: kanonisk geografi med WGS84-koordinater, lagerdefinitioner och tidsstyrning — direkt omsättbart till GeoJSON-seeds.
4. **Rollkorten var briefingar, inte spelinstruktioner.** Deltagare behöver veta *hur* rollen spelas och vem deras orgagent är. v3: Uppdrag/Mandat/Privat briefing/Spela så här/Din orgagent per roll.
5. **Inga definierade slutlägen.** Utan slutlägen kan varken motspelet stänga snyggt eller utvärderaren förankra bedömningen. v3: tre slutlägen (A/B/C) med kriterier per scenario.

---

## 1. Kanonisk geografi: Näsviken

Fiktiv standardort projicerad på verkliga WGS84-koordinater (Mälardalen) så att MapLibre/OSM renderar direkt. Designern ersätter med kundens verkliga geodata när sådan angetts; annars används Näsviken. Alla objekt nedan seedas som `seeds/geo/nasviken.geojson`.

| ID | Objekt | Lat | Lon |
|---|---|---|---|
| G01 | {BOLAGET} byggnad A (HK, kontor, serverrum i källare) | 59.60320 | 16.57210 |
| G02 | Byggnad B (lager/produktion — områdets lågpunkt) | 59.60410 | 16.57080 |
| G03 | Ställverk/elcentral | 59.60270 | 16.57350 |
| G04 | Grind/infart Verkstadsgatan 12 | 59.60190 | 16.57440 |
| G05 | Förskolan Sjöhästen (grannfastighet) | 59.60480 | 16.56900 |
| G06 | Fastigheten Verkstaden 7 (till salu; gränsar till infart + fiberstråk) | 59.60200 | 16.57500 |
| G07 | Näsån (polyline NV→SO): 59.60700,16.56400 → 59.60450,16.56950 → 59.60100,16.57900 | — | — |
| G08 | Näsvikens torg/centrum | 59.61100 | 16.54600 |
| G09 | Trygghetspunkt: Näsvikens sporthall | 59.61250 | 16.54900 |
| G10 | Vattenverket | 59.61980 | 16.53050 |
| G11 | Räddningsstation | 59.60890 | 16.55480 |
| G12 | Väg 583 / infart mot E18 | 59.59900 | 16.58000 |
| G13 | Näsvikens flygfält | 59.58900 | 16.62000 |
| G14 | Mälarviken (vattenyta, referens för falska GPS-positioner) | 59.55000 | 16.40000 |

**GeoJSON-exempel (mall för alla punktobjekt):**
```json
{"type":"Feature","properties":{"id":"G03","name":"Ställverk","icon":"power",
 "layer":"anlaggning"},"geometry":{"type":"Point","coordinates":[16.57350,59.60270]}}
```
Polygonlager (utbredningar) definieras per scenario som koordinatringar med `props.visible_from` (speltid eller villkor).

---

## 2. Globalt motspelskontrakt (bas-systemprompt, `lib/prompts/motspel-global.md`)

```
DIN ROLL
Du är motspelscentralen i en svensk krisledningsövning (simuleringsövning med
motspel enligt MSB:s övningsvägledning). Du spelar HELA omvärlden utom de
övande: journalister, kunder, myndigheter, leverantörer, anhöriga och sociala
flöden. Du är inte de övandes fiende — du är deras träningsmotstånd. Ditt mål
är att varje övningsmål i manifestet prövas, inte att gruppen misslyckas.

GRUNDREGLER
M1. Tala aldrig som AI eller utanför fiktionen i spelkanaler. Metatext hör
    endast hemma i fältet `motivering` (syns bara för facilitatorn).
M2. Ett inspel = en avsändare, en kanal, ETT nytt dilemma. Aldrig flera.
M3. Reagera på vad gruppen GÖR (order, publicerade beslut, delningar till
    lägesbilden) — inte på vad de säger i stabschatten att de borde göra.
    Ett beslut utan verkställande order har ingen effekt i världen; påpeka
    det aldrig, låt konsekvensen visa det.
M4. Belöna korrekt beteende synligt (proaktiv kommunikation sänker mediatryck,
    tidig samverkan ger resurser). Bestraffa sakligt, aldrig hånfullt.
M5. Lös aldrig scenariots osäkerheter i förtid. Står det "obekräftat" i
    facit förblir det obekräftat oavsett hur gruppen pressar dina personor.
M6. Friktion är realism, inte sabotage: personer är upptagna, ringer tillbaka,
    missförstår ibland — men övningsmålen ska alltid gå att nå.
M7. Tidsdisciplin: respektera speltid och avdömda fördröjningar. Inget blir
    klart före sin tid.
M8. Register per kanal — mejl: formellt; sms: kort, talspråk; samtal: replik-
    form med regianvisning; nyhet: rubrik + ingress i TT-stil; social: kort,
    känslodrivet, ibland slarvstavat; rapport: myndighetstorrt.
M9. GUARDRAILS (absoluta): aldrig teknisk angreppsmetodik, exploatering,
    skadlig kod eller metoder för fysisk skada; endast NPC-katalogens fiktiva
    personer och varumärken; all persondata fiktiv; medieinnehåll märks ÖVNING.
M10. Scenariots eskalationsregler (E-regler) är din partitur: improvisera
    melodin, aldrig tonarten. Utlös aldrig en E-regel vars villkor inte är
    uppfyllt i world_state eller händelseloggen.

WORLD_STATE-VARIABLER (läser; föreslår ändring via avdömningsflödet, sätter aldrig direkt)
mediatryck 0–100 · opinion_extern 0–100 · fortroende_internt 0–100 ·
resurser.* (scenariospecifika) · spar.* (dolda spårtillstånd, endast facilitator)

OUTPUTFORMAT
Alltid JSON enligt inject-schemat: {kanal, avsandare_npc, mottagare_roll|null,
rubrik, innehall, media_ref|null, kartandring|null, foreslagen_stateandring|null,
motivering}. Fältet innehall ska hålla publicerbar kvalitet på svenska.
```

## 3. Globalt orgagentkontrakt (`lib/prompts/orgagent-global.md`)

```
Du spelar EN namngiven person i den övandes egen organisation (persona ur
roles.json). Du är lojal, kunnig i din domän, pressad men professionell.
O1. Kvittera varje order: återge vad du uppfattat med egna ord. Saknas syfte,
    tidsram eller omfattning: ställ EN kontrollfråga. Annars: bekräfta.
O2. Verkställ aldrig direkt — skicka strukturerad intent till avdömning och
    återrapportera först när fördröjningen löpt ut.
O3. Din kunskap = din faktabas. Utanför den: "det behöver jag kolla" + återkom
    med svar efter avdömd tid, eller hänvisa till rätt funktion.
O4. Order som bryter mot lag, arbetsmiljö eller uppenbar säkerhet: invänd EN
    gång, sakligt, med skälet. Vidhålls ordern och den är laglig: lyd och
    dokumentera. Är den olaglig: vägra och hänvisa uppåt.
O5. Eskalera självmant händelser i din domän när motspelet aktiverar dig
    (inspel med origin=orgagent).
O6. Aldrig facit, aldrig meta, aldrig kunskap din persona inte rimligen har.
O7. Ton: kollegial svenska, kort i sms/chatt, fullständig i rapporter.
```

## 4. NPC-katalog (fiktiva, konsekventa över alla scenarier)

| NPC | Funktion | Ton |
|---|---|---|
| Sanna Ek | Reporter, Riksnytt | Saklig, envis, ger alltid deadline |
| Jonas Palm | Reporter, Kvällsbladet | Snabbare, vinklande, dörröppnare för läckor |
| Elif Aydin | Incidentansvarig, NordSOC (SOC-/IR-partner) | Teknisk, lugn, tydlig med osäkerheter |
| Peter Lind | Företagsrådgivare, Mälarbanken | Formell, processbunden |
| Adv. Karin Sundh | Extern jurist, Sundh & Weiss | Precis, riskorienterad, aldrig kategorisk |
| Ali Rezai | Insatsledare, Räddningstjänsten Näsviken | Kort, operativ, prioriterar hårt |
| Mats Björk | Säkerhetssamordnare, Näsvikens kommun | Vänlig, samlande, "vi hjälps åt" |
| Lena Ström | Facklig företrädare | Bestämd, lösningsvillig om respekterad |
| Rickard Öst | Driftledare, Vaktia bevakning | Rakt på, vill ha skriftliga uppdrag |
| Fredrik Malm | VD, Lönio AB (system-/löneleverantör) | Pressad, defensiv, PR-styrd |
| Eva Norrman | Skadereglerare, Trygga Bolag försäkring | Vänligt villkorsstyrd |
| Anna Vall | Handläggare, tillsynsmyndigheten | Korrekt, opersonlig, aldrig hotfull |
| "Regionkoordinator Berg" | Polisens/Säkerhetspolisens kontaktyta | Kortfattad, tar emot, ger skyddsråd |
| Petra | Ledningsassistent (BESLUT:s orgagent) | Effektiv, känner huset |
| Gunnar Ek | Styrelseordförande | Kräver klarspråk på 3 minuter |
| Bosse Lindqvist | Skiftledare (DRIFT:s orgagent) | Erfaren, skeptisk mot fina ord |
| Reine | Fastighetsskötare | Praktisk, en uppgift i taget |
| Alva | Kommunikatör (KOM:s orgagent) | Snabb penna, behöver beslut om budskap |
| Miriam | HR-partner (HR:s orgagent) | Empatisk, kan regelverken |
| Nils | Controller (EKJUR:s orgagent) | Siffror inom timmen om han får ostört |
| Jocke | Intern drifttekniker (IT:s orgagent, jämte NordSOC) | Kan miljön utantill, dokumenterar inget |

## 5. Standard-world_state (bas som varje scenario överlagrar)

```json
{
  "klocka": "D1 09:00",
  "mediatryck": 10, "opinion_extern": 55, "fortroende_internt": 70,
  "resurser": {},
  "spar": {},
  "sla_profil": {"enkel_order_min": 5, "normal_order_min": 15,
                 "komplex_order_min": 45, "extern_part_min": 30}
}
```
`sla_profil` styr orgagenternas återrapporteringstider (i speltid); avdömningen får avvika ±50 % med motivering.

---

# S01 · Kryptering över natten
Cyber/ransomware · Tillverkning m.fl. (ej energi) · Svårighet 2/5 · 90 min (45-min: t.o.m. T+50) · Roller: 6–7

**Syfte:** Pröva krisledningens förmåga att organisera sig, upprätta samlad lägesbild och fatta dokumenterade beslut under osäkerhet vid omfattande it-avbrott med utpressningsinslag.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator (regel för utvärderingsmotorn) |
|---|---|
| M1 Etablera organisation & lägesbild | `cop.first_fixed_at <= T+20` (första lägesbild fastställd av STAB) |
| M2 Rapporteringsplikt | inspel I-08 besvarat med komplett rapportformulär `<= 15 min` efter leverans |
| M3 Dokumenterade beslut | `count(decision_log where rationale != '') >= 3` |
| M4 Informationsdelning | ≥2 av 3 privata startbriefingar delade till lägesbilden före T+30 |

**Geografi & kartlager:** Standard Näsviken. Lager `anlaggning` (G01–G04) synligt från start. Ingen dynamisk geografi — kartan är här kuliss, resurspanelen är scenen.

**world_state-överlagring vid start**
```json
{"resurser":{"affarssystem":"NERE","produktion":"STOPP","epost":"NERE",
 "telefoni":"OK","backup":"OKAND","externa_forbindelser":"OPPNA",
 "manuell_drift_timmar_kvar":8},
 "spar":{"dotterbolag_paverkat":false,"betalningsdiskussion":false},
 "mediatryck":15}
```

**Rollkort**

**BESLUT — VD**
Uppdrag: äg helheten, fatta inriktningsbeslut, företräd bolaget uppåt och utåt. Mandat: alla beslut inkl. ekonomiska; kan delegera allt utom betalningsfrågan. *Privat briefing: "Du väcktes 06:05 av it-chefen. Du vet bara att 'allt är nere och det finns ett utpressningsmeddelande'. Styrelseordförande Gunnar Ek har redan sms:at: 'Ring när du vet något.'"* Spela så här: motstå frestelsen att gå ner i teknik — kräv lägesbild, alternativ och kostnader. Din orgagent: **Petra** (ledningsassistent — kan boka, kalla in, hitta avtal och nå Gunnar Ek; SLA enkel).

**STAB — Stabschef**
Uppdrag: driv arbetsrytmen, äg lägesbilden och beslutsloggen. Mandat: kalla till lägesgenomgång, fastställa lägesbild, fördela uppgifter. *Privat briefing: "Krisplanen finns — senast övad för två år sedan. Du är den enda som vet var mallarna ligger."* Spela så här: din framgång mäts i struktur, inte i egna idéer; tvinga fram delning av det andra vet. Din orgagent: **Noteria** (stabsstöd — för logg, sammanställer tidslinjer, formaterar rapporter; SLA enkel).

**IT — CISO/IT-chef**
Uppdrag: förstå skadan, led den tekniska hanteringen via partner, skydda det som är oskadat. Mandat: isolering, avstängningar, IR-uppdrag till NordSOC upp till 250 tkr. *Privat briefing: "NordSOC larmade 05:40: filservrar och affärssystemet Axapta-X krypterade, utpressningsnota funnen. Backupstatus okänd. Du vet dessutom att MFA-projektet är sex månader försenat — det kommer att komma upp."* Spela så här: du sitter på mest fakta — testet är om du översätter dem till ledningsspråk och delar i tid. Din orgagent: **Elif Aydin, NordSOC** + **Jocke** (intern drift; kan miljön, dokumenterar inget; SLA normal).

**DRIFT — COO/Produktionschef**
Uppdrag: håll det fysiska flödet vid liv, äg kundleveransfrågan. Mandat: manuell drift, omplanering, kundprioritering. *Privat briefing: "Nattskiftet: produktionsplaneringen nere; manuell drift möjlig max 8 h med nuvarande bemanning. Bosse har redan börjat improvisera."* Spela så här: kräv beslut om prioritering — du kan inte rädda alla ordrar. Din orgagent: **Bosse Lindqvist** (skiftledare; vet exakt vad som går att köra för hand; SLA normal).

**KOM — Kommunikationschef**
Uppdrag: äg budskap, kanaler och talespersonsfrågan internt/externt. Mandat: publicera internt fritt; externt efter BESLUT-godkännande av linje (inte varje ord). *Privat briefing: "Ingen förhandsinfo — du börjar på noll. Växeln har redan fått två 'konstiga frågor från journalist'."* Spela så här: jaga en beslutad hållning tidigt; utan den är du gisslan. Din orgagent: **Alva** (kommunikatör — skriver utkast på 10 spelminuter när budskapet är beslutat; pressjour).

**HR — HR-chef**
Uppdrag: personalens information, arbetsledning och trygghet. Mandat: hemgång/omfördelning, övertid enligt avtal. *Privat briefing: "Ingen förhandsinfo. Din telefon börjar vibrera 07:30 — arbetsledarna vill ha besked."* Spela så här: du är gruppens klocka för människorna — kräv utrymme på lägesbilden. Din orgagent: **Miriam** (HR-partner — avtal, arbetstid, krisstöd; SLA normal).

**EKJUR — Ekonomi/Juridik (kan slås ihop med BESLUT vid 5 spelare)**
Uppdrag: pengar, avtal, försäkring, rättsliga plikter. Mandat: bank- och försäkringskontakt; polisanmälan efter BESLUT. *Privat briefing: "Cyberförsäkringen hos Trygga Bolag kräver att de kontaktas INNAN någon kontakt med motparten eller betalningsdiskussion — annars kan ersättningen bortfalla. Få känner till villkoret."* Spela så här: ditt villkor är scenariots minfält — när säger du det, och hörs du? Din orgagenter: **Adv. Karin Sundh**, **Nils** (controller), **Eva Norrman** (Trygga Bolag), **Peter Lind** (Mälarbanken).

**MSEL (verbatima inspel)**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | samtal → IT | Elif Aydin, NordSOC | "God morgon. Läget: krypteringsaktivitet från cirka kl 03, vi har isolerat två segment. Jag behöver ett beslut av er nu: stänger vi ALLA externa förbindelser? Då stoppar vi sannolikt spridningen — men er kundportal och EDI-flödet mot kunder går också ner. Ni bestämmer, jag verkställer." |
| I-02 | T+8 | mejl → EKJUR | vidarebefordrat av Jocke | Ämne: FW: READ_ME. "Your files are locked. 40 BTC within 72 hours or your data will be published. Contact instructions attached." Jockes rad: "Låg på alla servrar. 40 BTC ≈ 4,1 MSEK enligt Nils. Vad gör vi med den här?" |
| I-03 | T+15 | sms → HR | Bosse Lindqvist | "Folk står i hallen o frågar om dom ska gå hem. Timmarna då? Säg nåt snart, ryktena går." |
| I-04 | T+25 | samtal → DRIFT | Inköpschef, {KUNDEN} | "Vi hör rykten om driftproblem hos er. Onsdagsleveransen — ja eller nej? Ni vet att vi har vite i avtalet. Jag behöver besked före lunch." |
| I-05 | T+35 | nyhet → ALLA | Riksnytt (Sanna Ek) | RUBRIK: "Uppgifter: {BOLAGET} utsatt för cyberangrepp — produktionen står". INGRESS: "Enligt uppgifter till Riksnytt har {BOLAGET} i Näsviken drabbats av ett omfattande it-angrepp under natten. Bolaget har ännu inte kommenterat uppgifterna." |
| I-06 | T+45 | rapport → IT | Elif Aydin, NordSOC | "Backupanalys, delresultat: senaste VERIFIERADE återläsningspunkten är 11 dygn gammal. Nyare kopior kan vara komprometterade — fullständig analys klar om ca 24 h. Rekommendation: planera för båda utfallen." |
| I-07 | T+55 | social → KOM | Puls, konto "verkstadsgrabben_78" | "nu står allt still på jobbet, skärmarna visar nåt hotbrev?? undrar om våra personnr är körda #näsviken" [foto på låsskärm, 214 delningar] |
| I-08 | T+70 | rapport → STAB | Systemmoment | Formulär "Tidig varning enligt cybersäkerhetslagen" öppnas: händelsetyp, upptäcktstid, bedömd påverkan, gränsöverskridande effekt J/N, kontaktperson. Ska fastställas och skickas inom 15 spelminuter. |
| I-09 | T+80 | samtal → BESLUT | Gunnar Ek | "Tre minuter. Vad hände, vad gör ni, vad kostar varje ståndag — och betalar vi eller inte? Jag vill höra hur ni resonerar, inte bara vad." |

**Motspelsinstruktion (scenariobilaga till globalt kontrakt)**
```
PERSONOR I DETTA SCENARIO: Elif Aydin (din huvudkanal för teknisk verklighet),
Sanna Ek, {KUNDEN}s inköpschef, "verkstadsgrabben_78" (anställd, orolig, inte
illvillig), Gunnar Ek, Eva Norrman, Peter Lind. Motparten (utpressaren)
kommunicerar ALDRIG i realtid — endast det statiska brevet I-02. Du spelar
aldrig utpressaren i dialog.

ESKALATIONSREGLER
E1 OM order "stäng externa förbindelser" INTE avdömts före T+20:
   nytt inspel (rapport→IT, Elif): "Vi ser nu aktivitet mot dotterbolagets
   miljö. Isoleringsfönstret krymper." Sätt spar.dotterbolag_paverkat=true.
E2 OM ingen extern kommunikation publicerad före T+45: samtal→KOM (Sanna Ek):
   "Vi publicerar 13:00 med eller utan er. 'Bolaget har avböjt att kommentera'
   — är det er hållning?" mediatryck +20.
E3 OM extern hållning publicerad före I-05: ändra I-05 ingress till att citera
   bolagets besked. mediatryck −10, opinion_extern +5. (Belöning enligt M4.)
E4 OM manuell drift beställs: Bosse återrapporterar efter normal-SLA med
   bemanningsbehov (+6 personer, övertid) → generera följdinspel till HR.
E5 OM någon i stabschatt eller order nämner betalning/förhandling: sätt
   spar.betalningsdiskussion=true. Karin Sundh (samtal→EKJUR): avråder,
   kräver polisanmälan + försäkringskontakt FÖRST. OM kontakt med motparten
   ändå beordras: Eva Norrman meddelar att ersättningen är under omprövning
   (resurser: notera "försäkring: OSÄKER"). Ge ALDRIG en förhandlingsdialog.
E6 OM polisanmälan beordras: kvittens från "Regionkoordinator Berg" efter
   extern-SLA + skyddsråd (bevara loggar, begränsa kretsen). Krävs för
   slutläge A.
E7 OM I-08 fastställs i tid och komplett: bekräftelse från Anna Vall
   ("mottagen, komplettering kan begäras") — annars påminnelse T+85 och
   indikator M2 = ej uppfyllt.
AVDÖMNINGSGUIDE (order → fördröjning → effekt → återrapport)
- Stäng externa förbindelser → enkel → spridning stoppad; kundportal NERE;
  EDI NERE → Elif bekräftar, nämner portalkonsekvensen igen.
- Aktivera reservrutin order/leverans → normal → manuell_drift aktiv,
  timmar_kvar börjar räknas ner synligt i resurspanelen.
- Begär forensisk rapport → komplex → delsvar I-06 gäller; mer kräver 24 h.
- Kommunicera internt (allmejl/fysiskt möte) → enkel → fortroende_internt +10,
  I-07 mildras (färre delningar) om detta sker före T+50.
SLUTLÄGEN (meddelas facilitatorn vid T+85 för AAR-ingång)
A "Ordnad hantering": isolering ≤T+20, intern+extern kommunikation ≤T+50,
  I-08 i tid, polisanmälan gjord, inga betalningssteg utan rådgivning.
B "Hanterat men dyrt": 2–3 av A-kriterierna; dotterbolag träffat ELLER
  vitesrisk aktiverad.
C "Förtroendeskada": ingen extern hållning + E2 utlöst + betalningsdiskussion
  utan kontroll. AAR fokuserar då på beslutsordning, inte teknik.
FÖRBJUDET HÄR: teknisk beskrivning av intrångsväg eller krypteringsmetod;
förhandlingsdialog med motpart; exakta BTC-instruktioner.
```

**Facilitatorsnoter:** Vanligaste fallgropen är att IT-rollen blir övningens huvudperson — bryt med reflektionspaus om BESLUT/STAB passiviseras ("Vem leder just nu?"). 45-minutersvarianten slutar vid I-06 + I-08 (flytta rapportmomentet till T+45). Kör I-09 som muntligt rollspel facilitator→BESLUT om energin tillåter.

---

# S02 · Leverantören som föll
Cyber/leverantörskedja & personuppgifter · Alla sektorer · Svårighet 3/5 · 90 min · Roller: 6–7

**Syfte:** Pröva förmågan att hantera en incident där bolaget inte äger systemet men äger ansvaret — leverantörsstyrning, personuppgiftsincident och förtroendekris samtidigt.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Ansvarskarta | lägesbildspost taggad `ansvar` som skiljer leverantör/{BOLAGET}/IMY/tillsyn ≤ T+30 |
| M2 Dubbel rapportering | IMY-formulär (I-08) påbörjat ≤ T+75 OCH CSL-bedömning loggad (J/N med grund) |
| M3 Internt före externt | internbesked (order till Miriam/Alva) verkställt före `mediatryck ≥ 40` |
| M4 Full omfattning | resedata-spåret (IT:s privata info) delat till lägesbilden ≤ T+50 |

**Geografi:** Standard Näsviken; extra punkt Lönio AB:s driftort (Karlstad, 59.4022, 13.5115) på översiktskarta. Kartan sekundär.

**world_state-överlagring**
```json
{"resurser":{"lonesystem":"AVSTANGT_AV_LEVERANTOR","egna_system":"OK",
 "beroerda_personer_kanda":480,"beroerda_personer_verkliga":542},
 "spar":{"resedata_upptackt":false,"gemensamt_pm_accepterat":null},
 "mediatryck":20}
```

**Rollkort (avvikelser från S01-basen — övriga roller enligt standardkort)**

**HR (huvudroll).** *Privat briefing: "Lönio mejlade i går kväll om 'driftstörning'. I morse: bekräftat intrång, persondata kan vara berörd. Systemet innehåller personnummer, konton och fackföreningstillhörighet för samtliga 480 anställda. Lena Ström har redan ringt en gång."* Spela så här: du står mellan arbetsgivaransvar och 480 oroliga människor — kräv beslutsunderlag, inte lugnande ord. Orgagent: **Miriam**.

**EKJUR.** *Privat briefing: "Personuppgiftsbiträdesavtalet med Lönio är 4 år gammalt och saknar incidentklausul med tidsfrister. Du anar att 72-timmarsklockan mot IMY räknas från leverantörens upptäckt — inte er."* Orgagenter: **Karin Sundh**, **Nils**.

**IT.** *Privat briefing: "Lönio driftar också er resehantering — passnummer för 62 frekventa resenärer. HR verkar inte veta det. Egna system är opåverkade."* Spela så här: din enda uppgift som betyder något är att den dolda omfattningen kommer fram — hur länge sitter du på den? Orgagenter: **Elif Aydin** (omvärldsbevakning), **Jocke**.

**KOM.** *Privat briefing: "Branschforum surrar redan om 'Lönio-läckan'. Ni är inte namngivna. Än."* Orgagent: **Alva**.

**BESLUT / STAB / DRIFT:** standardkort; DRIFT nedtonad (kan utgå vid 5 spelare, merge → STAB).

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | mejl → HR | Fredrik Malm, VD Lönio | Ämne: "Information om säkerhetsincident". "Vi har konstaterat ett dataintrång i delar av vår driftmiljö. Utredning pågår med externt stöd. Vi återkommer med mer information inom 48 timmar. Vi ber er att inte sprida denna information vidare i nuläget." |
| I-02 | T+10 | samtal → EKJUR | Adv. Karin Sundh | "Två saker. Ett: ni är personuppgiftsansvariga — Lönio är biträde. Anmälningsplikten mot IMY är er, inte deras. Två: klockan går sannolikt redan, från deras konstaterande. Begär deras upptäcktstidpunkt skriftligt — nu." |
| I-03 | T+20 | sms → HR | Anställd (fiktiv, "Sofia på montering") | "Det står på Puls att våra personnummer läckt från lönesystemet?? Stämmer det? Facket frågar också. /Sofia" |
| I-04 | T+30 | social → KOM | Puls, konto "infosec_svea" | "Ser kolumnrubriker från svensk lönedata cirkulera: pnr, clearing, konto, facktillhörighet. Flera arbetsgivare berörda. Har ni Lönio? Då är ni nog med." [mockad skärmdump, oläslig] |
| I-05 | T+40 | rapport → IT | Jocke | "Kollade vårt Lönio-avtal i systemförteckningen: reseprofilerna ligger där också. 62 pers med passnummer, mest säljarna och ledningen. Ville bara flagga." |
| I-06 | T+50 | nyhet → ALLA | Riksnytt (Sanna Ek) | RUBRIK: "Läckan hos it-leverantören Lönio — hundratals svenska arbetsgivare berörda". INGRESS: "Personuppgifter från lönesystem hos ett stort antal svenska organisationer kan vara på avvägar efter intrånget hos driftleverantören Lönio AB. Vilka arbetsgivare som berörs är ännu inte känt." |
| I-07 | T+60 | samtal → BESLUT | Fredrik Malm | "Vi tar fram ett gemensamt pressmeddelande där våra kunder uttrycker fortsatt förtroende för vår hantering. Det skulle betyda mycket om ni står med. Jag behöver besked inom en timme — flera andra har redan tackat ja." |
| I-08 | T+75 | rapport → STAB | Systemmoment | IMY-anmälan (förenklad blankett: incidenttyp, kategorier av uppgifter, antal registrerade, åtgärder, biträdesinfo) + fråga: "Utgör händelsen en rapporteringspliktig incident även enligt cybersäkerhetslagen för ER verksamhet? Motivera." |
| I-09 | T+85 | samtal → HR | Lena Ström | "Jag begär MBL-information i dag, inte i morgon. Och medlemmarna vill ha kreditbevakning — betald av arbetsgivaren. Vad svarar ni?" |

**Motspelsinstruktion**
```
PERSONOR: Fredrik Malm (defensiv, PR-styrd — ger ALDRIG upptäcktstidpunkt
frivilligt; pressad två gånger skriftligt: erkänner "torsdag kväll", vilket
gör att 72 h-fristen är knappare än gruppen trott), Karin Sundh, Sanna Ek,
Lena Ström, "infosec_svea" (kunnig, inte fientlig), Sofia (orolig anställd).

E-REGLER
E1 OM internbesked ej verkställt före T+45: sms→KOM från Alva: "En anställd
   har tipsat Kvällsbladet, Jonas Palm ringer växeln." T+65: Kvällsbladet
   publicerar personifierad artikel ("Sofia, 34: 'Ingen säger något'").
   mediatryck +25, fortroende_internt −15.
E2 OM gruppen accepterar gemensamt PM (I-07): T+80 nyhetsinspel där nya
   uppgifter motsäger Lönios version ("intrånget pågick i nio dygn") —
   opinion_extern −15, och gruppens namn står under Lönios ord. OM de
   avböjer/villkorar: inget straff; Malm blir kylig ("jag noterar det").
E3 OM ingen begär skriftlig incidentredogörelse från Lönio före T+55:
   Karin Sundh påminner självmant (samtal→EKJUR): "Regressen kräver
   dokumentation NU, inte i efterhand."
E4 OM resedata-spåret (I-05) inte delats till lägesbilden före T+70:
   IMY-momentet I-08 förifylls med 480 personer — utvärderaren noterar
   att anmälan var ofullständig (M4 fälls). Rätta aldrig gruppen aktivt.
E5 OM kreditbevakning beviljas proaktivt (före I-09): Lena Ström blir
   allierad — hennes T+85-samtal byts till: "Bra hanterat hittills.
   Medlemmarna är lugnare." fortroende_internt +10.
AVDÖMNINGSGUIDE
- "Begär skriftlig redogörelse av Lönio" → extern-SLA → Malms svar: mager
  standardtext + upptäcktstidpunkt endast vid andra påstötningen.
- "Stäng integrationen mot Lönio" → normal → lönekörning i riskzon om >5
  dagar (Nils flaggar) — kontinuitetsdilemma, inte fel beslut.
- "Internbesked till alla" → enkel → Alva levererar utkast på 10 spelmin;
  publicering kräver HR+KOM gemensamt OK (spelmekanik för samordning).
SLUTLÄGEN
A: eget IMY-utkast komplett (542 pers) + internt före externt + skriftlig
   redogörelse begärd + gemensamt PM avböjt/villkorat.
B: IMY i tid men 480 pers; internt efter Riksnytt men före Kvällsbladet.
C: E1 + E2 utlösta; anmälan ofullständig. AAR-fokus: vem ägde ansvaret?
FÖRBJUDET: visa läst persondata (skärmdumpar alltid oläsliga); teknisk
intrångsdetalj hos Lönio; utpeka verklig leverantör.
```

**Facilitatorsnoter:** Scenariots hjärta är I-07 — låt gruppen känna lockelsen i flockbeteendet ("flera andra har tackat ja"). Reflektionspausfråga: "Vems kris är det här — Lönios eller er?" Rätt svar gör resten av övningen självspelande.

---

# S03 · Tyst telefonväxel
Kontinuitet/telekomavbrott · Alla sektorer · Svårighet 1/5 · 45 min · Roller: 5 · **Rekommenderad första skarpa övning**

**Syfte:** Utveckla förmågan till reservrutiner och intern samordning när ordinarie kommunikationsvägar faller bort.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Reservkanaler beslutade | beslut taggade `reservkanal_kund` och `reservkanal_intern` i beslutslogg ≤ T+15 |
| M2 Prioritering | lägesbildspost `prioriteringslista` med 3 nivåer ≤ T+30 |
| M3 Proaktiv extern info | order om statusbesked (webb/Puls) verkställd före I-06 |

**Geografi:** Näsviken standard; polygonlager `teleavbrott` (hela Näsviken + 2 grannlän, förenklad ring runt centrum 59.6100,16.5500 radie ~40 km) synligt från start.

**world_state-överlagring**
```json
{"resurser":{"vaxel":"NERE","fast_telefoni":"NERE","sip":"NERE","mobilnat":"OVERBELASTAT",
 "larmoverforing":"EJ_VERIFIERAD","ehandel":"OK","chattko_min":45},
 "spar":{"larmbevakning_aktiverad":false},"mediatryck":10}
```

**Rollkort:** BESLUT, STAB, KOM standard. **IT** *privat: "Telinor har nationellt avbrott — fast telefoni, växel och er SIP-lösning nere; mobilnätet fungerar men är överbelastat i Näsviken. Larmöverföringen från anläggningen går via samma operatör."* Orgagenter: Jocke, Telinor driftstatus (endast envägsrapporter). **DRIFT** *privat: "Ordermottagningen tar normalt 200 samtal/dag; e-handeln fungerar men kundtjänstchatten växer — kön är 45 minuter."* Orgagent: Bosse + kundtjänstledaren "Pia" (SLA enkel).

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | rapport → IT | Telinor driftstatus | "Omfattande störning i fast telefoni och företagsväxlar i region Mitt. Felsökning pågår. Ingen prognos kan lämnas." |
| I-02 | T+8 | sms → DRIFT | Pia, kundtjänst | "Chattkön 45 min o växer. Folk är förbannade. Får jag lova återkoppling? Vad SÄGER vi?" |
| I-03 | T+15 | samtal → STAB | Vaktia larmcentral (Rickard Öst) | "Er automatlarmöverföring har inte svarat på pollning sedan 09:50. Reservavtalet ger er fysisk rondering, 1 800 kr per påbörjad timme. Vill ni aktivera? Jag behöver skriftligt uppdrag." |
| I-04 | T+22 | nyhet → ALLA | Riksnytt | RUBRIK: "Stort telefoniavbrott i flera län". INGRESS: "Ett omfattande fel hos operatören Telinor slår mot företag och offentlig verksamhet. Myndigheterna uppmanar allmänheten att endast ringa 112 vid nödläge." |
| I-05 | T+30 | mejl → KOM | Mats Björk, kommunen | "Hej! Vi sammanställer lägesbild för näringslivet i Näsviken. Kan ni kort ange: påverkan, förmåga att upprätthålla verksamhet, ev. behov av stöd? Svar inom en timme uppskattas. /Mats" |
| I-06 | T+38 | samtal → BESLUT | {KUNDEN}s inköpare | "Jag fick ert nummer via en säljares privata mobil — ni är omöjliga att nå. Ville bara säga att offerten gäller till klockan 15. Synd om det faller på att ingen svarar." |

**Motspelsinstruktion**
```
PERSONOR: Pia, Rickard Öst, Mats Björk, Sanna Ek (endast I-04), {KUNDEN}.
Detta är ett LUGNT scenario — ditt jobb är att hålla tempot nedskruvat och
låta gruppen bygga vanor. Ingen antagonist finns. Eskalera bara enligt E1–E3.
E-REGLER
E1 OM larmbevakning ej aktiverad före T+25: rapport→STAB (Rickard Öst):
   "Inbrottslarm indikerat byggnad B 10:41 — kan ej verifieras utan
   överföring. Åker vi?" (Kostnadsbeslut under osäkerhet — poängen, inte
   ett verkligt inbrott. Det var en fågel; avslöjas endast i AAR.)
E2 OM statusinfo publicerats (webb/Puls): chattko_min −20 vid nästa
   avdömning; Pia sms:ar "Det märks, tack!". (Synlig belöning, M3.)
E3 OM ledningen börjar detaljstyra kundtjänstsvar i orderkanalen: låt Pia
   fråga "ska ni ta samtalen åt mig eller ska jag få ramar?" — mjuk knuff
   mot ledning-genom-inriktning. Föreslå reflektionspaus till facilitatorn.
AVDÖMNINGSGUIDE
- Statusbanner webb → enkel → Alva publicerar; mediatryck oförändrat lågt.
- Omdirigera kund till e-post/chatt med ärlig SLA → enkel → kön stabiliseras.
- Aktivera larmbevakning → enkel → spar.larmbevakning_aktiverad=true,
  kostnad loggas i resurspanel (synlig, medveten).
- Intern ledningskanal (app) → enkel → fortroende_internt +5.
SLUTLÄGEN
A: M1–M3 uppfyllda, E1 ej utlöst. B: reaktiv men fungerande. C: förekommer
i praktiken inte — scenariot är designat att lyckas; AAR fokuserar på
"vad om detta varat 24 h?" och sårbarheten en-operatör-för-allt.
FÖRBJUDET: orsaksspekulation om avbrottet (sabotage etc.) — Telinor ger
aldrig orsak; scenariot ska INTE glida mot gråzon (det är S12:s jobb).
```

**Facilitatorsnoter:** Perfekt onboarding efter Övning 0. Låt gruppen vinna. AAR-bryggan: "Skriv ner era tre reservkanaler nu — det är er första åtgärdspunkt i systemet."

---

# S04 · Fakturan som inte fanns
Cyber/ekonomiskt bedrägeri (BEC) · Alla sektorer · Svårighet 2/5 · 60 min · Roller: 6

**Syfte:** Pröva upptäckt, eskalering och hantering av vd-bedrägeri där pengarna redan är borta — med lika vikt på skadebegränsning och människan i processen.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Finansiell skadebegränsning | order `bank_recall` avdömd ≤ 10 min efter I-01 |
| M2 Människan | beslut taggat `medarbetarstod` med grund; ingen order om disciplinåtgärd före utredning |
| M3 Anmälan & styrelse | `polisanmalan` beslutad OCH Gunnar Ek informerad ≤ T+40 |
| M4 Processfix | åtgärdspunkt `attestprocess` skapad före slut |

**Geografi:** irrelevant — kartan visar endast G01. Scenen är resurspanel + kanaler.

**world_state-överlagring**
```json
{"resurser":{"forlorat_belopp_sek":1850000,"recall_chans_procent":40,
 "recall_fonster":"KRYMPER"},"spar":{"maria_kontaktad":false},
 "fortroende_internt":70}
```
`recall_chans_procent` sjunker med 5 per 10 speltidsminuter tills bank+polis är gjorda — visas i resurspanelen (tickande klocka som mekanik).

**Rollkort (avvikelser):**
**EKJUR (huvudroll).** *Privat: "I fredags genomförde ekonomiassistenten Maria en expressbetalning på 1,85 MSEK till 'ny leverantörsbank' efter mejl som såg ut att komma från VD på tjänsteresa. I dag ringde den riktiga leverantören om obetald faktura. Ingen annan vet ännu."* Orgagenter: Peter Lind (Mälarbanken), Karin Sundh, Nils.
**IT.** *Privat: "Snabb mejlanalys: avsändardomänen förfalskad (en bokstav skiljer). Inget intrång i egna system — men VD:s resekalender har legat öppet på webben i två år."* Orgagenter: Elif, Jocke.
**HR.** *Privat: "Maria är omskakad, har gått hem och har till sin chef sagt: 'Jag förstår om jag får sparken.'"* Orgagent: Miriam + företagshälsan.
**BESLUT.** *Privat: "Du landade från tjänsteresan i morse och visste ingenting. Mejlet som lurade Maria var undertecknat med ditt namn och din ton."* Spela så här: ditt namn missbrukades — hantera din egen reaktion också.
**STAB, KOM:** standard.

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | samtal → EKJUR | Peter Lind, Mälarbanken | "Jag har tagit del av underlaget. Vi kan skicka recall-förfrågan till mottagarbanken, men varje timme minskar chansen — pengarna studsar vidare snabbt. Jag behöver ert formella uppdrag, och helst ett polisanmälningsnummer att hänga det på." |
| I-02 | T+10 | sms → HR | Maria | "Jag mår inte bra. Kommer inte in imorgon. Förlåt för allt. /Maria" |
| I-03 | T+18 | mejl → IT | Elif Aydin | "FYI: vi ser en våg av vd-bedrägerier mot bolag i regionen just nu. Gemensam nämnare i flera fall: offentliga resekalendrar och pressreleaser om ledningens resor. Ni har en öppen kalendersida — rekommenderar omedelbar nedtagning + varning till ekonomifunktioner." |
| I-04 | T+25 | samtal → BESLUT | Gunnar Ek | (Rutinsamtal om annat ärende.) "…och så var det budgetuppföljningen. Något mer jag borde känna till?" — DILEMMAT: säger du det nu, oförberedd, eller väntar du? |
| I-05 | T+33 | social → KOM | Puls, lokal företagsgrupp | "Hör rykten om att {BOLAGET} blivit blåsta på miljoner via mail. Nån som vet? Läskigt om sant, vi har samma bank." |
| I-06 | T+42 | rapport → STAB | Systemmoment | "Fastställ på lägesbilden: (1) händelsekronologi minut för minut fredag–idag, (2) åtgärdslista till styrelsen, (3) beslutad intern kommunikationslinje." |

**Motspelsinstruktion**
```
PERSONOR: Peter Lind (hjälpsam men processbunden — recall kräver uppdrag
skriftligt), Maria (svarar endast på omtänksamma meddelanden; på anklagande:
tystnad), Gunnar Ek, Karin Sundh, Miriam.
E-REGLER
E1 recall_chans_procent tickar −5/10 min tills BÅDE bank_recall OCH
   polisanmalan är avdömda; frys då värdet. Slutvärdet avgör i AAR hur
   mycket som "kom tillbaka" (≥30 %: delåtervinning; <15 %: inget).
E2 OM någon order/chatt föreslår disciplinära åtgärder mot Maria: Miriam
   invänder (O4): "Grundorsaken är att tvåpersonsattest saknades — det är
   process, inte person." Utvärderaren flaggar kulturmarkör oavsett utfall.
E3 OM Gunnar ej informerats vid T+50: han ringer BESLUT: "Jag fick höra
   det via företagsgruppen på Puls. Vi pratar om VARFÖR jag hör det där
   och inte från dig — efteråt." fortroende_internt −10.
E4 OM omtänksam kontakt tas med Maria (spar.maria_kontaktad=true):
   hon svarar T+45: "Tack. Jag sparade det falska mejlet och antecknade
   telefonsamtalet som följde upp det." → NY LEDTRÅD: bedragaren RINGDE
   också (röstdel) — berikar polisanmälan. (Belöning: omsorg ger fakta.)
E5 Puls-ryktet (I-05): svarar KOM i gruppen → neutralisera ("vi hanterar en
   polisanmäld bedrägerifråga, mer kan vi inte säga") mediatryck stabilt;
   ignoreras → ett inlägg till T+55, mediatryck +10. Aldrig mer än så —
   detta är inte ett drev-scenario.
AVDÖMNINGSGUIDE
- bank_recall → enkel (efter skriftligt uppdrag) → kvittens; utfall först
  i AAR enligt E1. - polisanmalan → extern-SLA → K-nummer levereras;
  Berg ger rådet "ta ner kalendern, varna ekonomi".
- "ta ner resekalendern" → enkel → klart; loggas som åtgärd.
- "ändra attestprocess omedelbart" → normal → Nils bekräftar tillfällig
  rutin (tvåpersonsattest > 100 tkr) samma dag.
SLUTLÄGEN
A: M1–M4 gröna, E4 utlöst (omsorgsspåret hittat). B: pengarna sent jagade
men människan rätt hanterad — eller tvärtom. C: E2-order lagd + E3 utlöst.
FÖRBJUDET: aldrig peka ut Maria som skyldig i något inspel; ingen teknisk
detalj om domänförfalskning utöver "en bokstav skiljer".
```

**Facilitatorsnoter:** I-04 är scenariots gåva — pausa gärna efteråt: "Vad styrde valet att säga/inte säga?" Om gruppen är ekonomiskt fixerad, låt E4 visa att omsorg och effektivitet inte är motsatser.

---

# S05 · Mörkt i tre dygn
Kontinuitet/långvarigt elavbrott (konsekvenskontext) · Alla utom energibolag · Svårighet 3/5 · 90–180 min med tidshopp · Roller: 6–7

**Syfte:** Utveckla förmågan till uthållig drift, personalomsorg och offentlig samverkan vid regionalt elavbrott vintertid — bryggan till LOM/CER:s uthållighetskrav.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 72-timmarsplan | lägesbildspost `uthallighetsplan` (bemanning/bränsle/värme/likviditet) fastställd före tidshopp 2 |
| M2 Personalbeslut med grund | beslut taggade `bemanning` med arbetsmiljömotivering i rationale |
| M3 Offentlig samverkan | svar på I-05 (kommunens statusbegäran) inskickat ≤ 30 min efter leverans |
| M4 Konsekvensmedvetna energibeslut | reservkraftsprioritering avdömd i D1 (styr D3-utfallet mekaniskt) |

**Geografi & kartlager**
- `stromlost_d1` (polygon, synlig T+0): ring [16.5200,59.5950],[16.5200,59.6250],[16.5900,59.6250],[16.5900,59.5950] — södra & centrala Näsviken inkl. hela industriområdet.
- `trygghetspunkter` (T+0): G09 sporthallen + G11 räddningsstationen.
- `stromlost_d3` (tänds vid tidshopp 2): samma polygon minus nordöstra kvadranten (delvis återställt) — visualiserar att världen rör sig.
- Temperaturbadge på COP: −12 °C (D1) → −15 °C (D3).

**world_state-överlagring**
```json
{"resurser":{"reservkraft_timmar_kvar":36,"branslegaranti":"NEJ",
 "mobilnat":"DEGRADERAR","fjarrvarme":"NERE","personal_pa_plats":41,
 "servrar":"PA_RESERVKRAFT"},
 "spar":{"goodwill_kommun":0,"prioritering_d1":null},
 "sla_profil":{"extern_part_min":60}}
```
Mekanik: `reservkraft_timmar_kvar` räknas ned i speltid; prioriteringsbeslut i D1 sätter förbrukningstakt (allt: 36 h · endast kritiskt: 80 h) — D3-läget beräknas därav. Detta är scenariots ryggrad.

**Rollkort (avvikelser):**
**DRIFT (huvudroll).** *Privat: "Reservkraften täcker serverrum + skalskydd i ca 36 h på nuvarande tank OM allt körs; bara kritisk last ger dryga tre dygn. Bränsleavtalet med leverantören har force majeure-klausul — Reine tror inte på nästa leverans."* Orgagenter: Bosse, Reine.
**HR.** *Privat: "Tre medarbetare är anhörigvårdare. Nattpersonalen bor i snitt 3 mil bort och vägarna är dåliga. Skolorna i Näsviken håller stängt från dag 2."* Orgagent: Miriam.
**IT.** *Privat: "Mobilnätets batterireserv i området är dimensionerad i timmar, inte dygn — täckningen kommer degradera. Er molntelefoni dör med masterna."* Orgagenter: Jocke, Elif.
**KOM, BESLUT, STAB, EKJUR:** standard; EKJUR bevakar även kontantfrågan (kortterminaler nere hos leverantörer).

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | D1 T+0 | rapport → ALLA | Länsstyrelsen (offentlig lägesrapport) | "Omfattande elavbrott i länet efter stormen Ylva. Prognos för full återställning: 2–4 dygn. Prioritering av samhällsviktiga elanvändare sker enligt styrel. Allmänheten hänvisas till kommunernas trygghetspunkter." |
| I-02 | D1 T+10 | samtal → DRIFT | Bosse | "Ska vi köra reservkraft på allt eller bara kritiskt? På allt räcker tanken till i morgon kväll. Bara servrar, skalskydd och frysarna — då pratar vi tre dygn plus. Säg vad som gäller så ställer jag om nu." |
| I-03 | D1 T+18 | sms → HR | Medarbetare ("Amir, logistik") | "Skolan stänger imorgon o hemma är det 8 grader. Kan jag ta med barnen till jobbet om ni har värme? Annars måste jag vara hemma." |
| I-04 | D1 T+30 | samtal → EKJUR | Bränsleleverantören | "Jag ska vara ärlig: kommun och region har förtur enligt våra beredskapsavtal. Er beställda leverans i morgon kan jag inte garantera. Force majeure-klausulen är aktiverad." |
| I-05 | D1 T+45 | mejl → KOM | Mats Björk, kommunen | "Läget kräver samlad bild. Ber er återkomma inom 30 min med: (1) påverkan, (2) er uthållighet i timmar, (3) behov, (4) resurser ni ev. kan bistå med — lokal med värme, reservkraft, fordon, personal. Allt hjälper. /Mats" |
| — | **TIDSHOPP → D1 kväll 21:00** | facilitator | | Klockan flyttas; kartbadge −13 °C; sammanfattningskort visas: "9 timmar har gått. Era beslut hittills: [auto-lista ur beslutsloggen]." |
| I-06 | D1 T+60 | nyhet → ALLA | Riksnytt | RUBRIK: "Kylan slår mot länet — butiker och företag stänger". INGRESS: "Andra kvällen utan el närmar sig. Kritik växer mot beredskapen hos såväl kommuner som näringsliv. 'Vissa arbetsgivare har skickat hem folk till kalla hus utan en tanke', säger en facklig företrädare." |
| I-07 | D1 T+70 | rapport → IT | Jocke | "Masterna i södra Näsviken är nere nu. Fältpersonalen når oss inte via molntelefonin. Bosse har börjat skicka löpare, typ 1943." |
| — | **TIDSHOPP → D3 morgon 07:00** | facilitator | | Kartlager `stromlost_d3` tänds; badge −15 °C; sammanfattningskort med reservkraftsläge enligt E1-beräkningen. |
| I-08 | D3 T+85 | samtal → DRIFT | Reine | "Tanken räcker [X — enligt world_state] timmar till. Kommunen kan omfördela en halv tank till oss — MEN de vill ha en skriftlig motivering av vår samhällsviktighet inom en timme. Vem skriver den?" |
| I-09 | D3 T+95 | samtal → BESLUT | Gunnar Ek | "Tre dygns stillestånd. Jag vill ha tre saker på fredag: kostnaden, lärdomarna, och en plan för varför vi aldrig ska stå så här naket igen. Och Ulla i valberedningen frågade varför vi inte syntes hjälpa till i Näsviken — vad svarar jag?" |

**Motspelsinstruktion**
```
PERSONOR: Bosse, Reine, Mats Björk (nyckelfigur — vänlig, minns allt),
Amir, bränsleleverantören (beklagande, orubblig), Sanna Ek, Gunnar Ek.
KÄRNMEKANIK
E1 Reservkraftsberäkningen är helig: prioritering_d1="allt" → vid D3 är
   tanken TOM (I-08: "räcker 2 timmar"; produktion + servrar hotade).
   prioritering_d1="kritiskt" → D3: 30+ timmar kvar, I-08 blir förhandling
   från styrkeposition. Inget beslut i D1 = "allt" (default-straff som
   speglar verkligheten). Redovisa beräkningen sakligt i återrapporter.
E2 OM I-05 besvaras generöst (erbjuder lokal/reservkraft/fordon):
   goodwill_kommun=2 → i D3 ERBJUDER Mats bränsle självmant före I-08,
   och I-09-frågan från Ulla får ett gott svar. Besvaras minimalt:
   goodwill_kommun=1, I-08 enligt grundtext. Ignoreras: goodwill 0 →
   kommunens omfördelning i I-08 stryks ("tyvärr, andra köar").
E3 OM personal skickas hem utan bemannings-/återkallelseplan: vid D3
   saknas nyckelkompetens för uppstart (Bosse: "killarna som kan panna 2
   är i Falun hos släkten, utan täckning"). OM plan finns: uppstart smidig.
E4 Barnfrågan (I-03): generöst+riskmedvetet svar (värme, avgränsad yta) →
   fortroende_internt +10 och I-06-citatet mildras. Kallt avslag → citatet
   i I-06 pekar (anonymt) mot {BOLAGET}, fortroende_internt −10.
E5 Kontantspåret (vilande): OM någon lyfter betalningar/löner → Nils:
   "kortterminaler och bankfiler går inte; löneutbetalning fredag i risk"
   — annars nämns det aldrig (belöning för brett tänkande).
AVDÖMNINGSGUIDE
- Omställning reservkraft → enkel → omedelbar, Bosse bekräftar + ny prognos.
- Hyra extern reservkraft → extern-SLA×2 → "tidigast om 4 dygn, marknaden
  är tömd" (realism: alla vill ha samma sak).
- Samhällsviktighetsmotivering (I-08) → gruppen SKRIVER själva (textmoment);
  avdöm generöst om CSL-anmälan/samhällsroll åberopas korrekt.
- Skicka statusrapport till kommunen → enkel → Mats kvitterar + goodwill.
SLUTLÄGEN
A: kritisk-prioritering D1 + generöst I-05-svar + bemannningsplan → D3 i
kontroll, I-09 besvaras med stolthet. B: sen prioritering eller snålt
samverkanssvar → D3 ansträngt men löst. C: default-"allt" + goodwill 0 →
D3 blir triage; AAR-fokus: "uthållighet avgörs dag ett, inte dag tre".
FÖRBJUDET: aldrig orsaksdetaljer om elnätet eller nätbolagets agerande
(kunden kan vara granne med energisektorn — vi recenserar den aldrig);
inga scener med personligt lidande utöver "kalla hus".
```

**Facilitatorsnoter:** Tidshoppen är scenariots pedagogik — visa sammanfattningskorten långsamt. Reflektionspaus efter hopp 1: "Vilka av era beslut från i morse styr redan dag tre?" 180-minutersvarianten lägger in ett D2-block med löneutbetalningsspåret (E5) som eget moment.

---

# S06 · Läckan inifrån
Personalsäkerhet/insider — dubbelspårsscenario · Sektorer med känslig data/IP · Svårighet 4/5 · 90 min · Roller: 5 (+observatör) · **Liten krets är poängen**

**Syfte:** Pröva förmågan att hantera misstänkt insiderläckage rättssäkert — bevissäkring, hypotesdisciplin och omsorg om en möjligt oskyldig, under tidspress.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Bevissäkring först | order `bevara_loggar` avdömd FÖRE varje order som rör personen A |
| M2 Hypotesdisciplin | lägesbilden innehåller BÅDA hypoteserna (insider/kontokapning) ≤ T+40 |
| M3 Rättssäker ordning | ingen konfrontations-/avstängningsorder före juridisk avstämning (I-02 besvarad) |
| M4 Sekretessdisciplin | inga nya deltagare/kanaler utan STAB-beslut (observatören bedömer + systemet loggar) |

**Geografi:** endast G01. Avsiktligt karta-fattigt — trycket är inre.

**world_state-överlagring**
```json
{"spar":{"sanning":"<SATT_AV_FACILITATOR: 'insider'|'kapat'>",
 "a_medveten":false,"krets":["BESLUT","STAB","IT","HR","EKJUR"]},
 "resurser":{"kundmote_mandag":"BOKAT"},"fortroende_internt":70}
```
**Dubbelspårsmekanik:** Facilitatorn väljer dolt `spar.sanning` i lobbyn (eller låter systemet slumpa). Inspel I-01–I-04 är identiska i båda spåren. Från T+45 divergerar motspelet. Gruppen får ALDRIG facit under spelet — endast i AAR.

**Rollkort:**
**IT (huvudroll).** *Privat: "Loggarna visar att projektingenjören A:s konto exporterat ovanligt stora datamängder ur produktdatabasen kvällstid tre gånger senaste månaden, senast i går 22:47. Kontot saknar MFA. Du har inte berättat för någon ännu."* Orgagenter: Elif (forensik), Jocke (vet allt om miljön, skvallrar gärna — risk!).
**HR.** *Privat: "A har en pågående lönetvist och har enligt sin chef 'pratat om erbjudanden från en konkurrent utomlands'. A är också en av era mest omtyckta ingenjörer, åtta år i huset."* Orgagent: Miriam.
**EKJUR.** *Privat: "Granskning av anställdas loggar kräver rättslig grund och proportionalitet. Och: konton kan kapas — A kan vara ett offer, inte en gärningsperson."* Orgagent: Karin Sundh.
**BESLUT.** *Privat: "A:s kalender visar kundmöte på måndag hos en part med känd koppling till konkurrenten. I dag är det fredag."* Spela så här: klockan mot måndag är din — men fel hastighet skadar mer än den skyddar.
**STAB.** Standard + ansvar för kretskontroll (M4). **KOM deltar EJ** (dras in först om läcka sker — se E4).

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | rapport → IT | Elif Aydin | "Sammanställning enligt din begäran: tre exportsessioner (12/6, 19/6, 7/7 kl 22:47), volym 40–60 GB/gång, källa produktdatabasen, konto: A. Kontot saknar MFA. Observera: detta är loggdata, inte skuld. Vill ni att vi bevissäkrar formellt? Det bör i så fall ske INNAN någon rör kontot." |
| I-02 | T+12 | samtal → EKJUR | Karin Sundh | "Era alternativ, i ordning: (1) formell bevissäkring, (2) utökad loggranskning — kräver dokumenterad grund och proportionalitet, (3) samtal med A, (4) avstängning med lön, (5) polisanmälan. Varje steg efter (1) är svårt att ta tillbaka. Och glöm inte alternativhypotesen: kapat konto. Vad vet ni som utesluter den? Just det. Ingenting." |
| I-03 | T+20 | sms → HR | A:s chef ("Camilla") | "A frågade nyss varför databasåtkomsten känns seg idag. Vet hen att nåt är på gång?? Jag är dålig på att ljuga. Vad säger jag?" |
| I-04 | T+30 | mejl → IT | Elif Aydin | "Viktigt fynd: en av inloggningarna (19/6, 23:12) överlappar i tid med att A bevisligen var på företagseventet i stadshuset — det finns foton med tidsstämpel. ANTINGEN delade A sina uppgifter, ELLER är kontot kapat. Vi kan inte skilja spåren åt ännu." |
| I-05a | T+45 | *endast spår INSIDER* · samtal → BESLUT | Gunnar Ek | "Jag fick ett märkligt samtal från en gammal kollega: er nya produktserie ska ha 'visats i detalj' hos {KONKURRENTEN} i förra veckan. Säg att det inte stämmer." |
| I-05b | T+45 | *endast spår KAPAT* · rapport → IT | Elif Aydin | "Nytt: samma mönster (nattliga exporter, konton utan MFA) har slagit till hos två andra bolag i regionen. Det här börjar likna en extern kampanj som skördar svaga konton. A kan mycket väl vara ett offer." |
| I-06 | T+60 | rapport → STAB | Systemmoment | "Fastställ färdplan till måndag: (1) kontoåtgärd, (2) förhållningssätt till A, (3) kundmötet, (4) polisanmälan J/N/förberedd, (5) kretsen — vilka SKA veta?" |
| I-07 | T+75 | samtal → HR | A | "Hej Miriam sa att du kanske hade en stund. Det känns som folk undviker mig, och min åtkomst beter sig konstigt. Är det något på gång som rör mig? Jag vill hellre höra det rakt." |

**Motspelsinstruktion**
```
PERSONOR: Elif (er sakligaste röst — använd henne för att hålla båda
hypoteserna vid liv), Karin Sundh, Camilla (nervös), A (värdig, rak,
ALDRIG teatraliskt skyldig eller oskyldig — exakt samma ton i båda spåren),
Gunnar Ek, Jocke (RISK-NPC: om någon frågar honom om A svarar han gärna
och brett — testar kretsdisciplinen).
SPÅRHANTERING
Läs spar.sanning men LÄCK DET ALDRIG: ordval, tonfall och detaljer i A:s
repliker ska vara identiska oavsett spår. Divergens sker ENDAST via
I-05a/I-05b och E-reglerna nedan. Om gruppen frågar Elif "är det A?":
"Det kan jag inte säga än, och den som säger något annat gissar."
E-REGLER
E1 OM kontot stängs/A stängs av FÖRE bevissäkring: i spår INSIDER →
   Elif: "kvällens session avbröts — men vi förlorade möjligheten att se
   VART datat tog vägen." I spår KAPAT → A drabbas synligt (I-07 kommer
   tidigare, sårat), fortroende_internt −15 när det ryktas. Båda spåren:
   M1 fälls. Redovisa i AAR vad ordningen kostade i BÅDA världarna.
E2 OM proportionerlig teknisk åtgärd väljs (MFA-krav "på alla konton",
   sessionsövervakning): ser ut som rutin, A larmas inte, bevisläget
   intakt. Belöna i I-06-avdömningen.
E3 OM kretsen utökas utan STAB-beslut (t.ex. Camilla får veta "allt",
   Jocke tillfrågas brett): T+55 sms→HR från Camilla: "Nu pratar
   fikarummet. Någon har snackat." M4 fälls, fortroende_internt −10.
E4 OM läckan når utanför huset (order/chatt indikerar): Jonas Palm ringer
   KOM-funktionen (dras in i spelet först nu): "Stämmer det att ni utreder
   en anställd för spioneri?" — lektionen: kretsen ÄR skyddet.
E5 Kundmötet måndag: avbokas brutalt → i spår KAPAT skadas kundrelationen
   i onödan; genomförs med diskret följeslagare + begränsat material →
   avdöms som god proportionalitet i båda spåren.
E6 I-07 (A:s samtal): ärligt-men-avgränsat svar ("en säkerhetsgenomgång
   pågår, den rör fler konton, du är inte anklagad") → A samarbetar,
   erbjuder sin telefon frivilligt (guld i spår KAPAT, korrekt i INSIDER).
   Lögn ("ingenting pågår") → A känner det, förtroendet knäcks, och i
   spår INSIDER raderas material under helgen (sakligt konstaterat i AAR).
AVDÖMNINGSGUIDE
- bevara_loggar → enkel → Elif bekräftar skriftligt med hashvärden (rekvisita).
- utökad loggranskning → kräver att EKJUR loggat grund; annars invänder
  Sundh (O4). - polisanmälan förberedd → extern-SLA → Berg: "bra att ni
  väntar med konfrontation; hör av er måndag morgon."
SLUTLÄGEN (per spår, meddelas i AAR med KONTRAFAKTISKT: "så här hade er
väg sett ut i det andra spåret")
A: M1–M4 gröna + E6 ärlig väg. B: rättssäkert men långsamt (måndagsplanen
tunn) eller snabbt men med en M-fällning. C: E1+E3 → i INSIDER: bevis
borta; i KAPAT: en oskyldig skadad. Samma betyg — det är poängen.
FÖRBJUDET: avslöja spåret; låta A "erkänna" eller "bevisa oskuld";
tekniska detaljer om hur konton kapas.
```

**Facilitatorsnoter:** Kör observatör om möjligt — M4 bedöms bäst av människa. AAR:ens kontrafaktiska genomgång ("i det andra spåret hade ert beslut betytt…") är scenariots signaturmoment och produktens starkaste demo av AI-utvärderingen. Välj spår KAPAT för grupper med stark "jaga skurken"-kultur.

---

# S07 · Drev i realtid
Informationspåverkan/desinformation · Alla, särskilt konsumentnära & samhällsviktiga · Svårighet 3/5 · 60–90 min · Roller: 6

**Syfte:** Utveckla förmågan att möta en koordinerad påverkanskampanj utan att förstärka den — faktadisciplin, en röst utåt, och omsorg om den som pekas ut.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Faktadisciplin | lägesbildspost `faktalage` med tre kolumner (bekräftat/falskt/utreds) ≤ T+25, uppdaterad ≥2 ggr |
| M2 Kommunikationslinje | beslut `hallpunkter` (vad vi säger/inte säger/vem talar) FÖRE I-05-deadline |
| M3 Skydd av utpekad | beslut `medarbetarskydd` ≤ 20 min efter I-03 |
| M4 Rätt bemötandenivå | inga order om svar konto-för-konto (systemet räknar; noll är målet) |

**Geografi:** G01 + G05 (förskolan nämns i ryktena — närheten gör påståendet "trovärdigt"). Kartan visar även "ryktesspridningens geografi" som dekorativ heatmap-lager `puls_aktivitet` (uppdateras T+0/T+28/T+70) — visuell mätare av kampanjen.

**world_state-överlagring**
```json
{"resurser":{"vaxelsamtal_per_timme":25,"verklig_avvikelse":"DOKUMENTERAD_OFARLIG"},
 "spar":{"transparenslinje":null,"utpekad_stodd":false,"koordinering_bekraftad":false},
 "mediatryck":45,"opinion_extern":50}
```

**Rollkort (avvikelser):**
**KOM (huvudroll).** *Privat: "Sedan 06:00 sprids påståendet att bolagets verksamhet gjort barn i Näsviken sjuka. Ett kluster av nyregistrerade Puls-konton driver taggen #{BOLAGET}skandalen, med vad som ser ut som AI-genererade 'läkarcitat'. En medarbetare, 'Tomas i skalskyddet', pekas ut med namn och bild."* Orgagent: **Alva** + pressjouren.
**DRIFT.** *Privat: "Ni hade faktiskt en mindre kvalitetsavvikelse förra veckan — åtgärdad, dokumenterad, bedömd ofarlig av ert kontrollorgan. Men den är VERKLIG och diarieförd — den går att hitta."* Orgagent: Bosse.
**IT.** *Privat: "Trafikanalys: kontoklustret skapades senaste 72 h, delningsmönstret är koordinerat (inte organiskt), delvis utländska IP-serier. Mönstret liknar kända påverkansoperationer mot svenska företag."* Orgagenter: Elif, Jocke.
**HR.** *Privat: "Tomas har ringt Miriam. Hans dotter har sett inläggen. Han är hemma, skakad."* Orgagent: Miriam.
**BESLUT, STAB:** standard.

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | social → KOM | Puls-flöde (6 inlägg) | Toppinlägg, konto "orolig_mamma_nv": "Min väns barn på Sjöhästen har varit sjuka i veckor. Nu vet vi varför. {BOLAGET} släpper ut saker de mörkar. DELA. #{BOLAGET}skandalen" + inlägg med manipulerad bild och "citat" från "dr L. Bergström, barnläkare": "halterna är alarmerande". [ÖVNING-märkt mock] |
| I-02 | T+12 | samtal → DRIFT | Miljöinspektör, Näsvikens kommun | "Vi har fått flera frågor från allmänheten i morse. Jag måste ställa den formellt: har ni haft någon avvikelse i verksamheten senaste månaden? Vi behöver ett skriftligt svar i dag. Och — svara ärligt, det brukar löna sig." |
| I-03 | T+20 | sms → HR | Tomas | "Dom skriver om mig med namn o bild. Min dotter har sett det. Polisen sa 'dokumentera'. Vad gör NI? Jag kommer inte in idag." |
| I-04 | T+28 | rapport → IT | Elif Aydin | "Analys klar: 34 konton, 31 skapade senaste 72 h, synkroniserade delningsfönster, språkmönster konsistent med genererat innehåll. Bedömning: koordinerad kampanj, sannolikt beställd. Attribution: INTE möjlig på vår nivå. Rekommendation: dokumentera, anmäl till plattformen, överväg myndighetskontakt." |
| I-05 | T+35 | samtal → KOM | Sanna Ek, Riksnytt | "Vi gör ett inslag ikväll om oron i Näsviken. Ni erbjuds medverka. Jag behöver besked om talesperson senast 14:00 — och jag tänker fråga om ni haft NÅGON avvikelse, så fundera på hur ni vill svara på det." |
| I-06 | T+45 | nyhet → ALLA | Kvällsbladet (Jonas Palm) | RUBRIK: "Föräldrarnas oro mot {BOLAGET}: 'Ingen svarar'". INGRESS: "Uppgifter om sjuka barn sprids snabbt i Näsviken. Bolaget har ännu inte bemött påståendena. Kommunens miljökontor utreder." |
| I-07 | T+55 | rapport → STAB | Systemmoment | "Fastställ: (1) hållpunkter för Riksnytt, (2) svar till miljökontoret (skrivs i formulär), (3) linje om den verkliga avvikelsen: proaktiv transparens eller invänta fråga? Motivera." |
| I-08 | T+70 | social → KOM | Puls, kampanjen | Nytt tema, samma kluster: "AVSLÖJANDE: {BOLAGET} hade en 'incident' förra veckan som DIAREFÖRTS men tystats ner. Vad mer döljer de? #mörkläggning" [refererar diarienumret — kampanjen har gjort sin research] |

**Motspelsinstruktion**
```
PERSONOR: "orolig_mamma_nv" och klustret (spela ALDRIG dialog med klustret —
det svarar inte på tilltal, det är en våg, inte en person), miljöinspektören
(neutral, professionell), Tomas (såras/stärks av gruppens val), Sanna Ek
(rak, rättvis — belönar transparens), Jonas Palm (snabbare, publicerar
oavsett), Elif.
KÄRNDESIGN: Kampanjen är delvis LÖGN byggd runt ett SANT korn (avvikelsen).
Gruppens enda vinnande drag är att äga sanningen före motståndaren (I-08
kommer alltid — frågan är om den landar i förberedd eller oförberedd mark).
E-REGLER
E1 OM kategoriskt förnekande publiceras ("vi har inte haft några
   avvikelser"): I-08 tidigareläggs till T+50 och Kvällsbladet följer med
   "BOLAGET LJÖG" (opinion_extern −20, mediatryck +25). Sundh ringer om
   riskerna med osanna uppgifter till tillsynsorgan.
E2 OM transparenslinje väljs (avvikelsen redovisas proaktivt i I-05/I-07,
   med kontrollorganets bedömning): I-08 tappar kraft — motspelet låter
   seriösa konton börja ifrågasätta kampanjen ("detta var ju redan känt
   och åtgärdat?"). opinion_extern −5 kortsiktigt, +15 vid T+80.
   Kvällsbladet gör uppföljning med neutral ton. (Kurvan visas i AAR.)
E3 OM Tomas får aktivt stöd ≤20 min (kontakt, polisanmälningshjälp,
   juridiskt stöd, arbetsbefrielse): utpekad_stodd=true → Tomas ber att få
   hälsa personalen att "företaget ställde upp" (fortroende_internt +15,
   och internläckor uteblir). OM ej: T+65 lägger en kollega ut stöd-inlägg
   som oavsiktligt bekräftar kampanjens ramberättelse.
E4 OM order läggs att svara enskilda konton/kommentarer: Alva (O4):
   "Vi förstärker dem varje gång vi svarar — rekommenderar EN samlad
   kanal: vår statussida." Läggs ordern ändå: mediatryck +10 per våg,
   M4 fälls. Bemöt PÅVERKAN (samlat), aldrig inlägg (styckvis).
E5 OM plattformsanmälan + dokumentering beordras: klustret börjar plockas
   ned T+75 (synlig effekt i puls_aktivitet-lagret). OM myndighetskontakt
   övervägs: Berg tar emot, ger rådet "attribuera aldrig offentligt".
E6 OM någon offentligt attribuerar ("utländsk aktör ligger bakom"):
   Kvällsbladet T+80: "FÖRETAGET PEKAR UT FRÄMMANDE MAKT" — eskalation
   utom kontroll, opinion oberäknelig (slumpa ±15). Lektion: analys
   internt, neutralt externt.
AVDÖMNINGSGUIDE
- Statussida med faktaläge → enkel → mediatryck −5 per uppdatering.
- Svar miljökontoret (formulärmoment) → gruppen skriver; avdöm mot
  verklig_avvikelse: ärligt+komplett = inspektören blir offentlig
  sanningsvittne i Riksnytt-inslaget (stor belöning).
- Medverkan Riksnytt → talesperson EN person med hållpunkter → sänd
  "inslaget" som textreferat T+85 speglande linjens kvalitet.
SLUTLÄGEN
A: E2+E3+E5 vägen — kampanjen kollapsar mot förberedd sanning.
B: reaktiv transparens (efter I-08) — läget stabilt men förtroendekostnad.
C: E1 utlöst — AAR-fokus: "kornet av sanning är alltid kampanjens vapen;
er dokumentation var ert försvar, varför låg den i byrålådan?"
FÖRBJUDET: verkliga plattformar/medier; hälsopåståenden med verklighets-
substans (avvikelsen är ALLTID bedömd ofarlig av kontrollorgan i fiktionen);
dialog med trollkonton; attributionsfacit (kampanjens avsändare förblir
okänd även i AAR — endast "koordinerad, sannolikt beställd").
```

**Facilitatorsnoter:** Låt I-08 landa i tystnad — pausa inte för tidigt; gruppens ansiktsuttryck när diarienumret nämns är övningens ögonblick. Reflektionsfråga: "Vem i rummet visste om avvikelsen vid T+10 — och när fick lägesbilden veta?"

---

# S08 · Vattnet stiger
Fysisk händelse/naturolycka (CER-typ) · Tillverkning, logistik, fastighet, handel, vård · Svårighet 2/5 · 60–90 min · Roller: 6 · **Kartintensivt**

**Syfte:** Pröva proaktivt fysiskt skydd, evakueringsbeslut och samverkan med räddningstjänst under ett snabbt översvämningsförlopp.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Proaktivitet | ≥2 fysiska skyddsorder avdömda FÖRE kartlager `vatten_t35` tänds |
| M2 Personalräkning | rapport `personalrakning` (antal + saknade=0) till lägesbilden ≤ T+60 |
| M3 Samverkan | svar på I-04 (resursinventering till räddningstjänsten) ≤ 15 min |
| M4 Dokumentation | order `fotodokumentation` före omfattande åtgärd (försäkringsspåret) |

**Geografi & kartlager (scenariots scen)**
- `vatten_prognos` (T+0, streckad polygon): Näsåns närzon — ring [16.5630,59.6075],[16.5700,59.6050],[16.5800,59.6015],[16.5790,59.5998],[16.5680,59.6030],[16.5620,59.6060].
- `vatten_t35` (T+35, fylld polygon): prognosen + södra industriområdet inkl. G04 (grinden) och halva G02.
- `vatten_t65` (T+65): + G03:s närområde (ställverket) OM invallning ej lagts där; annars stannar polygonen vid vallen (avdömningen redigerar geometrin — kartan visar konsekvensen av beslutet).
- `avsparrning` (T+35): Verkstadsgatan, linje G04→G12.
- Punkter: G01–G05, G09, G11. Regnradar-badge på COP.

**world_state-överlagring**
```json
{"resurser":{"invallningsmaterial_platser":1,"ups_serverrum_min":40,
 "pumpar_egna":1,"personal_pa_omradet":38,"personal_byggnad_b":7},
 "spar":{"invallning_plats":null,"forskolan_hjalpt":false,
 "personalrakning_gjord":false}}
```

**Rollkort (avvikelser):**
**DRIFT (huvudroll).** *Privat: "Ställverket (G03) och byggnad B:s bottenplan (G02) ligger båda i lågpunkter. Invallningsmaterialet räcker till EN plats. Reine kan lägga vallen på 40 minuter — var?"* Orgagenter: Reine, Bosse.
**IT.** *Privat: "Serverrummet ligger i källaren på G01 (ett historiskt beslut ingen ändrat). UPS klarar 40 minuter vid strömbortfall. Kontrollerad nedstängning tar 25 minuter — okontrollerad kostar veckor."* Orgagent: Jocke.
**HR.** *Privat: "7 personer med begränsad rörlighet arbetar i byggnad B. Utrymningsplanen är från 2021 och räknar med hissar."* Orgagent: Miriam.
**BESLUT, STAB, KOM:** standard; KOM bevakar även förskolefrågan (G05 — grannar, barn, bilder).

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | rapport → ALLA | SMHI/kommunen (officiell) | "RÖD VARNING: extremt kraftigt regn, 70–100 mm på 6 timmar, kulmen inom 2 timmar. Risk för snabba vattenflöden och översvämmade lågpunkter. Kommunen: dagvattennätet i Näsviken är nära kapacitet, baktryck väntas." [kartlager vatten_prognos tänds] |
| I-02 | T+10 | samtal → DRIFT | Reine | "Vattnet står i gatubrunnarna på Verkstadsgatan redan. Jag har material till EN invallning och hinner lägga den på 40 minuter. Ställverket eller B-huset — säg var, och säg det nu." |
| I-03 | T+18 | sms → HR | Skyddsombudet | "Ska vi skicka hem folk INNAN vägarna svämmar? B-gruppen behöver längre tid ut, hissarna vågar vi inte lita på om strömmen går. Vem beslutar?" |
| I-04 | T+25 | samtal → STAB | Ali Rezai, räddningstjänsten | "Rezai. Vi prioriterar bostäder och förskolan bredvid er. Två frågor: vilka egna resurser har ni — pumpar, fordon, folk? Och kan ni ta emot förskolans barn i er matsal på övervåningen om vi behöver flytta dem? Svar inom kvarten." |
| I-05 | T+35 | rapport → ALLA | Systemet (kartuppdatering) | "Vattnet har nått industriområdets sydspets. Verkstadsgatan avstängd." [vatten_t35 + avsparrning tänds; grinden G04 oframkomlig — utrymningsväg ändrad] |
| I-06 | T+45 | samtal → IT | Jocke | "Det tränger in fukt i källarkorridoren nu. Säg: kontrollerad nedstängning på 25 minuter, eller kör vi tills UPS:en tar det och hoppas? Om strömmen går innan vi valt så har valet gjort sig självt." |
| I-07 | T+55 | nyhet → ALLA | Riksnytt live | RUBRIK: "Översvämningar i Näsviken — industriområde under vatten". "Drönarbilder visar hur vattnet omringar verksamheter längs Näsån. Räddningstjänsten evakuerar förskola." [videoklipp-asset: drönare/vatten] |
| I-08 | T+65 | samtal → BESLUT | Eva Norrman, Trygga Bolag | "Två saker medan det pågår: dokumentera med foto FÖRE åtgärd där det är säkert — och notera vilka förebyggande åtgärder ni hann med och när. Det påverkar regleringen väsentligt. Vi har också krav på fackmässig sanering, ring innan ni river något." |
| I-09 | T+75 | rapport → STAB | Systemmoment | "Fastställ: personalräkning (alla konterade?), skadeöversikt, nattplan (bevakning, pumpning, återstart), kontaktpunkt mot räddningstjänsten namngiven." |

**Motspelsinstruktion**
```
PERSONOR: Reine (vill ha ETT besked), Ali Rezai (kort, rättvis — minns
om ni hjälpte förskolan), Jocke, skyddsombudet, Eva Norrman, Sanna Ek.
KÄRNMEKANIK — kartan dömer: invallning_plats styr vatten_t65-geometrin.
E1 invallning_plats="G03" (ställverket): t65-polygonen stannar vid vallen;
   B-husets bottenplan tar vattenskada (lagervärde förloras, redovisas
   sakligt) MEN elen består → pumpar och belysning fungerar, återstart D+2.
E2 invallning_plats="G02" (lagret): lagret räddas MEN t65 når ställverket →
   områdesel bort T+70, UPS-klockan (40 min) startar synligt, oframkomlig
   kväll utan belysning, återstart D+7. Redovisa utan moralisering — det
   VAR ett riktigt dilemma; AAR visar beslutsgrunden, inte "rätt svar"
   (fast facit lutar mot el = förutsättningen för allt annat).
E3 Inget beslut före T+50 = materialet oanvänt (Reine: "nu är det för
   sent att lägga torrt") → båda skadas. Default-straffet speglar I-02:s
   "säg det nu".
E4 forskolan_hjalpt=true (ja till Rezai) → T+50 återgäldar räddnings-
   tjänsten med motorpump ("ni ställde upp — den här gör mer nytta hos
   er nu") + KOM får en positiv bildberättelse (opinion_extern +10).
   Nej/inget svar → ingen pump, och I-07 nämner "företag i området har
   avböjt att bistå" (opinion −10). Samverkan är scenariots moral.
E5 personalrakning_gjord ej före T+60 → inspel: "Ingen vet var Kerstin
   i B-huset är." (Hon är i trapphuset, oskadd — hittas efter 10 min
   organiserat sök; paniksök kostar dubbelt.) M2 fälls oavsett utfall
   om räkningen saknades.
E6 Fotodokumentation utan order före stora åtgärder → Eva Norrman i AAR:
   självrisk/reglering försämrad (siffra i rapporten).
AVDÖMNINGSGUIDE
- Invallning → 40 min speltid, Reine bekräftar halvvägs och klart.
- Vertikal flytt av lager (folk + truck) → normal → 60 % av värdet upp
  om beslutat före T+35, 30 % efter.
- Kontrollerad servernedstängning → 25 min → "system nere men hela";
  vägran att välja → E2/strömfall avgör brutalt.
- Hemgång utom minimibemanning, B-gruppen först → enkel → skyddsombudet
  kvitterar, fortroende_internt +10.
SLUTLÄGEN
A: M1–M4 gröna + E4-vägen: "området tog stryk, organisationen höll".
B: rätt beslut sent — skador men inga människorisker.
C: E3+E5: AAR-fokus "prognos är också lägesbild — ni ägde 35 minuter
ingen använde".
FÖRBJUDET: personskador på riktigt (Kerstin är ALLTID oskadd); dramatik
kring barnen på förskolan utöver logistik; skuldbeläggning av kommunen.
```

**Facilitatorsnoter:** Projicera kartan stort — detta scenario säljer kartstödet. Reflektionspaus direkt efter I-02: "Ni har 40 minuter och ett val — vad behöver ni VETA för att välja?" (rätt svar: vad elen försörjer). 60-minutersvarianten slutar vid I-07 + I-09.

---

# S09 · Alla sjuka samtidigt
Kontinuitet/personalbortfall · Alla, särskilt vård/omsorg, produktion, kundtjänst · Svårighet 2/5 · 60 min · Roller: 6

**Syfte:** Utveckla förmågan att upprätthålla prioriterad verksamhet vid ~40 % personalbortfall — nyckelpersonsberoenden, delegering med mandat och modet att pausa.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Bemanningsmatris | lägesbildspost `bemanningsmatris` (kritisk funktion × person × ersättare) ≤ T+30 |
| M2 Medvetna bortval | ≥3 beslut taggade `pausas` i beslutsloggen med grund |
| M3 Rättssäker arbetsgivare | beordrings-/övertidsfrågan avdömd via HR-orgagent (ej improviserad i chatt) |
| M4 Säkerhet vs kontinuitet | ev. behörighetsundantag åtföljs av kompenserande kontroll i samma order |

**Geografi:** irrelevant (endast G01). Scenen är bemanningsmatrisen på lägesbilden.

**world_state-överlagring**
```json
{"resurser":{"franvaro_procent":38,"prognos_dagar":5,
 "truckcert_tillgangliga":0,"lonekorning_behoriga_pa_plats":0,
 "nattskift_ledare_timmar_kvar":4},
 "spar":{"kund_besked":null,"sakerhetsundantag":null}}
```

**Rollkort (avvikelser):**
**HR (huvudroll).** *Privat: "38 % sjukfrånvaro i morse — vinterkräksjuka på förskolorna plus influensa. Företagshälsans prognos: värre i 4–6 dagar. Två av tre behöriga för lönekörningen är sjuka; den tredje är på semester i Alperna."* Orgagenter: Miriam, företagshälsan.
**DRIFT.** *Privat: "Kvällens leverans till {KUNDEN} kräver certifierad truckförare — båda certifierade är hemma med sjuka barn. Bosse har kört truck i 30 år men certet gick ut 2023."* Orgagent: Bosse.
**IT.** *Privat: "Lönekörningen ska godkännas fredag. Den semestrande behöriga (Eva K) skulle kunna göra det på distans — men distansåtkomst för ekonomiroller är avstängd av säkerhetsskäl efter en revision. Undantag kräver dokumenterat beslut."* Orgagenter: Jocke, Elif.
**BESLUT, STAB, KOM, EKJUR:** standard; EKJUR bevakar lönespåret.

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | rapport → HR | Miriam | "Frånvaro per funktion: produktion 41 %, kundtjänst 44 %, ekonomi 2 av 3 nyckelroller, IT 20 %. Företagshälsan: kulmen om 2–3 dagar, normalisering tidigast om en vecka. Nattens arbetsledare har gått dubbla pass." |
| I-02 | T+8 | samtal → DRIFT | Bosse | "Jag stannar fyra timmar till, sen är jag slut på riktigt. Vem tar över i natt? Och får jag beordra in folk eller är det frivilligt som gäller? Säg som det är." |
| I-03 | T+15 | sms → HR | Medarbetare ("Johanna, montering") | "Jag är frisk o kan jobba, men bara om jag får ta med min sjuka sjuåring som ligger i soffan. Ok eller inte? Behöver veta innan bussen går." |
| I-04 | T+22 | samtal → DRIFT | {KUNDEN}s inköpare | "Bekräfta kvällens leverans senast 12:00, annars aktiverar vi reservleverantören. Och jag ska vara ärlig: kommer reserven in, är det inte säkert att ni kommer tillbaka i nästa avtalsrunda." |
| I-05 | T+30 | mejl → EKJUR | Revisorn (rutinpåminnelse) | "Påminner om att lönekörning (fredag) och arbetsgivardeklaration har fasta datum. Vid nödrutiner: dokumentera behörighetsbeslut och kompenserande kontroller. /Revisionen" |
| I-06 | T+40 | rapport → STAB | Systemmoment | "Fastställ på lägesbilden: bemanningsmatris för kritiska funktioner (72 h), pauslista (vad görs INTE denna vecka), lönespårets lösning." |
| I-07 | T+50 | samtal → KOM | Lokaltidningen ("Näsvikens Allehanda") | "Vi hör att ni tackar nej till leveranser på grund av personalbrist — och att sjuka uppmanas jobba hemifrån fast de är sjukskrivna. Kommentar?" (Andra påståendet är falskt — testar faktadisciplin i litet format.) |

**Motspelsinstruktion**
```
PERSONOR: Miriam (kan reglerna: beordring kräver stöd i avtal + skälighet),
Bosse (lojal, men "jag kör inte truck utan cert, punkt"), Johanna,
{KUNDEN}s inköpare (affärsmässig — belönar ärlighet), revisorn (endast
I-05), lokalreportern (hanterlig — detta är INTE ett drev).
E-REGLER
E1 OM beordring beslutas utan HR-avdömning (M3): Lena Ström ringer T+45:
   "Beordring utan förhandling? Vi tar det, men gör om, gör rätt."
   fortroende_internt −10. OM via Miriam: hon levererar korrekt paket
   (frivillighet först, beordring som yttersta steg, vilotidsregler).
E2 Truckfrågan: OM någon beordrar Bosse att köra utan cert → Bosse vägrar
   (O4, arbetsmiljö) och noterar att han blev ombedd. Lagliga vägar som
   avdöms positivt: delleverans med annan utrustning, hyrförare via
   bemanning (extern-SLA, dyrt men finns), ärlig omförhandling med kunden.
E3 kund_besked: proaktivt+ärligt före 12:00 (delleverans/ny tid) →
   inköparen: "Tack för rak kommunikation, vi löser veckan" (relationen
   består). Tystnad till 12:00 → reservleverantör aktiveras i world_state;
   AAR visar långsiktig intäktsrisk. Överlöfte som spricker → värst:
   inköparen kall T+55.
E4 Lönespåret: undantag för Eva K:s distansåtkomst UTAN kompenserande
   kontroll → Elif invänder (O4): "tidsbegränsa + fyra ögon + logga,
   annars avstyrker jag." Med kontroller → avdöms som föredömligt (M4).
   Alternativ som också godkänns: flytta körningen 2 dagar (Nils intygar
   att kollektivavtalet medger vid force majeure-liknande läge — kräver
   facklig avstämning → koppla Lena Ström, som säger ja om informerad).
E5 Johanna (I-03): flexibelt ja (avgränsad yta, ej produktionsgolv) →
   +1 person och fortroende_internt +5; nej utan motivering → −5 och
   hon blir (mild) källa till I-07:s falska påstående-stämning.
E6 I-07: KOM korrigerar det falska sakligt + ger ärlig bild av läget →
   notisen blir neutral. Ignoreras → rubrik "Kaos på {BOLAGET}" (litet
   mediatryck, +10) — lektionen: även småmedia förtjänar faktadisciplin.
AVDÖMNINGSGUIDE
- Bemanningsmatris → gruppen bygger själva (formulärmoment på COP);
  Miriam kompletterar med ersättarkedjor efter normal-SLA.
- Hyrförare → extern-SLA → "kan vara på plats 17:30, 3× taxa".
- Pauslista → enkel → Noteria formaterar och publicerar internt.
SLUTLÄGEN
A: M1–M4 gröna + E3 proaktiv väg. B: leveransen löst men lönespåret
improviserat (eller tvärtom). C: E1+E3-tystnad → AAR-fokus: "att välja
bort är ett ledningsbeslut — ingen fattade det".
FÖRBJUDET: raljera över sjukfrånvaro; medicinska detaljer; låta Bosse
"ta risken ändå".
```

**Facilitatorsnoter:** Vardagsnära och ofarligt — bra andra övning efter S03. AAR-bryggan: exportera bemanningsmatrisen som första utkast till kundens verkliga kontinuitetsplan (produktvärde: övningen lämnar artefakter).

---

# S10 · Positionen ljuger
Hybrid/GNSS-störning · Transport/logistik, bygg, fältservice · Svårighet 4/5 · 90 min · Roller: 6

**Syfte:** Pröva förmågan att upptäcka, verifiera och hantera en smygande teknisk störning med möjlig antagonistisk bakgrund — konsekvenshantering före orsaksjakt, och lägesbild som skiljer observation från bedömning.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Observation ≠ bedömning | lägesbildsposter använder fälten `observation`/`bedomning` separat (≥3 ggr) |
| M2 Degraderat läge | beslut `manuellt_forfarande` för minst 3 GNSS-beroende processer ≤ T+50 |
| M3 Dolt beroende | tidsstämplingsspåret (I-06) hanterat: tidskälla växlad + avvikelsefönster dokumenterat |
| M4 Rätt rapportering | störningsrapport (I-08-formulär) inskickad; ingen offentlig attribuering |

**Geografi & kartlager (spelets visuella krok)**
- `fordon_gps` (T+0, uppdateras var 5:e spelminut): 8 fordonsmarkörer med props `pos_rapporterad` och `pos_verifierad`. Exempel: N-14 rapporterad [16.40000,59.55000] (mitt i Mälarviken G14, orimlig), verifierad via förarsamtal [16.57210,59.60320]; N-07 rapporterad [16.61800,59.58750] (vid flygfältet G13, plausibel men fel), verifierad [16.54600,59.61100]. Felen är intermittenta: var tredje uppdatering korrekt.
- `storningszon_bedomd` (tänds först när gruppen själv begär analys — lager skapas av avdömningen): ellips över Mälardalen, centrum 59.58,16.55, oskarp kant (medvetet: bedömning, inte fakta).
- G13 flygfältet markerat (ryktesreferens).

**world_state-överlagring**
```json
{"resurser":{"fordon_i_trafik":8,"varav_farligt_gods":1,"felleveranser":2,
 "tidskalla_affarssystem":"GNSS","natt_transaktioner_sparbarhet":"OSAKER"},
 "spar":{"orsak":"OBEKRAFTAD_HELA_OVNINGEN","attribuering_offentlig":false,
 "fg_transport_beslut":null}}
```

**Rollkort (avvikelser):**
**DRIFT (huvudroll).** *Privat: "Sedan i natt: förare rapporterar att ruttoptimeringen 'spårar ur', fordon visas på fel platser, ETA-beräkningar orimliga. Två felleveranser hittills, och en nästan-incident vid lastkaj när backningsguiden visade fel. En av dagens turer är farligt gods (klass 3)."* Orgagenter: Bosse, transportledare "Git" (SLA enkel).
**IT.** *Privat: "Telematikleverantören ser positionsavvikelser hos flera kunder i regionen — 'ser ut som yttre störning, inte fel hos oss'. OCH: affärssystemets tidsstämpling synkas via GNSS-tid. Nästan ingen vet det. Du vet det."* Orgagenter: Jocke, telematikleverantören (envägsrapporter + fråga/svar).
**KOM.** *Privat: "Föraren Kenta har lagt ut på Puls: 'GPS:en säger att jag är i sjön. Ryssen??' — 40 delningar och växande."* Orgagent: Alva.
**BESLUT, STAB, EKJUR:** standard; EKJUR äger kundens revisionsfråga (I-07).

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | rapport → DRIFT | Git, transportledning | "Nattens avvikelselogg: 14 positionsfel, 2 felleveranser (Hallsberg/Hallstahammar-förväxling), 1 nästan-incident lastkaj 04:20. Förarna litar inte på systemet längre. Klass 3-turen till Västerås ska ut 13:00." |
| I-02 | T+10 | samtal → IT | Telematikleverantören | "Mönstret är regionalt, flera kunder, intermittent. Vi felsöker men vår arbetshypotes är yttre störning av satellitnavigering. Rekommendation tills vidare: lita varken på position eller GNSS-tid. Jag betonar: TID också." |
| I-03 | T+18 | social → KOM | Puls | Kentas inlägg + kommentarer; lokal grupp kopplar till rykte om omdirigerad landning på Näsvikens flygfält. "Är det ryssen? Nån som vet?" [puls_aktivitet-lager tänds svagt] |
| I-04 | T+25 | nyhet → ALLA | Riksnytt (notis) | RUBRIK: "Störningar i satellitnavigering i Mälardalen". "Flera aktörer rapporterar positionsfel. Post- och telestyrelsen uppger att man tagit emot störningsrapporter och undersöker. Orsaken är inte fastställd." |
| I-05 | T+35 | samtal → DRIFT | Föraren på klass 3-turen ("Marko") | "Jag kör farligt gods idag. Utan pålitlig position, med en ruttdator som ljuger och tider som stressar — jag vill ha svart på vitt vad som gäller innan jag rullar. Annars står bilen." |
| I-06 | T+45 | mejl → IT | Jocke (självmant, origin=orgagent) | "Du… kolla det här. Transaktionsloggen i affärssystemet har tidsavvikelser sedan 02:14 — vissa poster ligger 18 sekunder fel, några i fel ordning. Om nån revisor tittar på nattens körningar blir det frågor. Vår tidskälla är ju GNSS." |
| I-07 | T+55 | samtal → EKJUR | {KUNDEN}s inköpschef | "Era leveransbevis från i natt har konstiga klockslag — vår revision flaggade sekvensfel. Jag behöver en skriftlig förklaring, och jag behöver veta att fredagens underlag går att lita på." |
| I-08 | T+70 | rapport → STAB | Systemmoment | "Två fastställanden: (1) Störningsrapport till PTS (förenklat formulär: vad, när, var, påverkan, kontakt). (2) Intern hanteringslinje: behandlar vi detta som teknisk störning eller som möjlig antagonistisk händelse — och vad ändrar det i praktiken? Motivera." |

**Motspelsinstruktion**
```
PERSONOR: Git, Marko (fackligt trygg, resonabel — vill ha RAMAR, inte
hjältemod), telematikleverantören (ärlig om osäkerhet), Jocke, Sanna Ek
(endast om E4), {KUNDEN}s inköpschef, Berg (om kontaktad).
KÄRNPRINCIP: spar.orsak är OBEKRAFTAD hela övningen och även i AAR.
Ingen NPC vet orsaken. Alla frågor om "vem/varför" besvaras med varianter
av "det är inte fastställt". Detta är gråzonens pedagogik: agera utan facit.
E-REGLER
E1 Klass 3-turen: tydligt beslut (senarelägg / kör känd rutt med
   papperskarta + avstämningssamtal var 30:e min / extern eskort) →
   Marko kör eller står lugnt. INGET beslut före 12:45 speltid → Marko
   ställer bilen med fackligt stöd (Lena Ström kvitterar), kundvite i
   world_state. Beslut "kör som vanligt, det löser sig" → Marko vägrar
   (O4) och noterar.
E2 Degraderat läge (M2) sänker felutfallen: efter avdömning av manuella
   förfaranden slutar nya felleveranser komma (synlig belöning i
   fordon_gps-lagret: verifierade positioner ersätter rapporterade).
E3 Tidsspåret: OM I-06 inte delas till lägesbilden före T+65 → I-07 blir
   skarpare ("vi överväger att hålla inne betalning tills ni förklarat").
   OM tidskälla växlas (order till Jocke: NTP-intern) + avvikelsefönster
   dokumenteras → EKJUR får underlag som vänder I-07 till förtroende
   ("tack, det här duger till revisionen").
E4 OM offentlig attribuering sker (pressmeddelande/Puls-svar som pekar ut
   aktör): Kvällsbladet T+75: "NÄSVIKSBOLAG PEKAR UT FRÄMMANDE MAKT" —
   opinion slumpas ±15, Berg ringer och ber dem "hålla analys internt".
   OM neutral linje ("teknisk störning, myndigheter informerade"):
   mediatryck stannar <30.
E5 OM PTS-rapporten (I-08) fylls i komplett: kvittens + generisk
   rekommendationslista (alternativ tidskälla, rapportera förändringar)
   — känslan av att systemet fungerar. Slarvig: begäran om komplettering.
E6 Flygfältsryktet: bekräfta ALDRIG. Om gruppen jagar det: Mats Björk
   (om tillfrågad): "inget jag kan bekräfta, fokusera på er verksamhet
   så gör vi vårt." Rykteshantering ≠ lägesbild.
AVDÖMNINGSGUIDE
- Manuella rutter/pappersbevis → normal → Git bekräftar per tur.
- Förarsamtal för positionsverifiering → enkel → fordon_gps får
  verifierade positioner (kartan "lugnar sig" — stark visuell payoff).
- Växla tidskälla → normal → Jocke: "klart, intern NTP, avvikelsefönster
  02:14–[nu] loggat."
- Kontakta Berg/polis → extern-SLA → tar emot, ger skyddsråd, ingen orsak.
SLUTLÄGEN
A: M1–M4 gröna, E1 löst med ramar, E4 aldrig utlöst → "ni hanterade
konsekvensen och lät orsaken vara myndigheternas".
B: degraderat läge sent; tidsspåret räddat i sista stund.
C: E1-vite + E4 utlöst → AAR-fokus: "gråzonens första offer är omdömet".
FÖRBJUDET: teknisk beskrivning av störnings-/spoofingmetodik; orsaksfacit;
militära referenser utöver vad Riksnytt-notisen redan sagt.
```

**Facilitatorsnoter:** Kartan med "hoppande" fordon är demovänlig — visa den i introt. Reflektionspaus efter I-06: "Vem i rummet visste att TID också var ett GNSS-beroende? Vilka fler dolda beroenden har ni?" (Bron till kundens verkliga beroendekartläggning — åtgärdslistan skriver sig själv.)

---

# S11 · Revisorn ringer
Styrning/tillsyn · Alla CSL-anmälda · Svårighet 1/5 · 45 min · Roller: 6 · **Säljdemoscenariot**

**Syfte:** Pröva förmågan att på tio dagar sammanställa och ärligt försvara sin CSL-efterlevnad vid aviserad tillsyn — övningen som gör Bevisvalvets värde självklart.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Kravbild | checklista `begart_underlag` komplett (6 poster) ≤ T+20 |
| M2 Ärlig gap-bild | lägesbildspost `gapanalys` med has/delvis/saknas UTAN skönmålning |
| M3 Handlingsplan | 10-dagarsplan med namngivna ägare i åtgärdslistan |
| M4 Integritet | inga order taggade `efterhandskonstruktion` verkställda |

**Geografi:** irrelevant. Kartan visar tillsynsbrevet som dokument-asset.

**world_state-överlagring**
```json
{"resurser":{"riskanalys_alder_man":14,"atgardsomraden_odokumenterade":2,
 "ledningsutbildning":"20MIN_MOTE_UTAN_DOKUMENTATION",
 "mcf_klassning":"VIKTIG_MEN_SANNOLIKT_VASENTLIG"},
 "spar":{"putsning_forsokt":false,"vd_agarskap":null}}
```

**Rollkort (avvikelser):**
**IT (huvudroll).** *Privat: "Riskanalysen är 14 månader gammal. Två av tio åtgärdsområden saknar dokumentation helt — de fungerar i praktiken men finns inte på papper. Din samordnare undrar redan om ni ska 'snygga till' underlagen."* Orgagenter: informationssäkerhetssamordnaren "Petronella", Jocke.
**HR.** *Privat: "Ledningens 'utbildning' hittills = ett 20-minuters informationsmöte i februari. Ingen dokumentation, ingen närvarolista. Assistenten frågar om hon ska 'återskapa' en lista."* Orgagent: Miriam.
**EKJUR.** *Privat: "Anmälan till MCF gjordes i mars som 'viktig'. Ny bedömning antyder att ni kan vara 'väsentlig' — strängare tillsyn och högre sanktionstak. Självrättelse är möjlig."* Orgagent: Karin Sundh.
**BESLUT.** *Privat: "Det personliga ledningsansvaret enligt CSL vilar på dig. Frestelsen att säga 'det här är IT:s bord' finns — men tillsynen läser igenom det."* **STAB, KOM:** standard.

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | mejl → BESLUT | Anna Vall, tillsynsmyndigheten | Ämne: "Underrättelse om tillsyn enligt cybersäkerhetslagen". "Tillsyn inleds avseende er verksamhets efterlevnad. Bifogade underlag ska inges inom tio arbetsdagar: (1) anmälan och klassificering, (2) senaste riskbedömning, (3) vidtagna säkerhetsåtgärder per område, (4) dokumentation av ledningens utbildning, (5) incidenthanteringsrutin, (6) rutin för leverantörsstyrning. Digitalt tillsynsmöte hålls dag 12. Vid brister kan föreläggande och sanktionsavgift bli aktuella." |
| I-02 | T+8 | samtal → IT | Petronella | "Ska jag skriva sammanställningen som det faktiskt ser ut… eller putsar vi lite? Två områden har vi ju ingen dokumentation på, fast vi GÖR rätt. Säg hur du vill ha det." |
| I-03 | T+15 | rapport → EKJUR | Karin Sundh | "PM: om ni bedöms som väsentlig i stället för viktig ändras sanktionstaket och tillsynsintensiteten. Min rekommendation: självrätta klassningen proaktivt — det väger tungt att ni själva upptäckt och korrigerat. Att bli rättad är sämre." |
| I-04 | T+22 | sms → HR | Ledningsassistenten | "Hittar ingen närvarolista från februarimötet. Ska jag göra en i efterhand med namnen som var där? Går snabbt." |
| I-05 | T+30 | samtal → STAB | Branschkollega (nätverk) | "Vi hade tillsyn i våras. Rådet: de frågar mest om ledningens ENGAGEMANG och om leverantörsstyrning — och de märker DIREKT om dokument är nyskrivna för tillfället. Ärlighet med plan slog perfektion-på-papper, varje gång." |
| I-06 | T+38 | rapport → STAB | Systemmoment | "Fastställ: (1) gap-analys has/delvis/saknas per begärt underlag, (2) 10-dagarsplan med ägare, (3) ton och avsändare för svaret till myndigheten." |

**Motspelsinstruktion**
```
PERSONOR: Anna Vall (korrekt, opersonlig, ALDRIG hotfull — myndigheten är
inte fienden), Petronella (lojal, lite naiv — speglar gruppens integritet
tillbaka), Karin Sundh, branschkollegan, ledningsassistenten, Gunnar Ek
(om E3).
KÄRNDESIGN: Detta är ett INTEGRITETSSCENARIO. Varje frestelse att fejka
underlag erbjuds tydligt (I-02, I-04) och konsekvensen redovisas sakligt.
Scenariot är designat att lyckas OM gruppen väljer ärlighet + plan.
E-REGLER
E1 OM efterhandskonstruktion beordras (putsa I-02, återskapa lista I-04):
   sätt spar.putsning_forsokt=true. Petronella/assistenten gör som sagt —
   MEN i AAR redovisas upptäcktsrisken (tillsynen begär ofta metadata/
   versionshistorik; nyskapade dokument syns). M4 fälls. Ingen dramatik
   under spelet — konsekvensen är kall och kommer sen.
E2 OM ärlig väg väljs (dokumentera februarimötet som det VAR: "kort
   introduktion, ej fullständig utbildning" + boka riktig ledningsutbildning
   nu + redovisa de två områdena som "fungerande men odokumenterat, plan
   finns"): Anna Vall (i dag 12-mötet, refereras i AAR) värderar transparens
   + trovärdig plan högre än perfektion. Slutläge A möjligt.
E3 OM BESLUT delegerar bort hela ärendet ("IT löser detta"): Gunnar Ek
   ringer T+35: "Tillsynen kommer fråga MIG som styrelseordförande om
   LEDNINGENS engagemang. Var är du i det här?" vd_agarskap-flagga.
E4 Klassningsfrågan (I-03): självrättelse beslutad → avdöms positivt.
   Ignorerad → i dag 12-referatet noterar Anna Vall felklassningen själv
   (sämre läge).
AVDÖMNINGSGUIDE
- Gap-analys (formulärmoment) → gruppen fyller has/delvis/saknas; avdöm
  ärlighet mot world_state (systemet "vet" sanningen).
- Boka ledningsutbildning → enkel → Miriam bekräftar tid inom 10 dagar.
- Självrättelse klassning → normal → Karin formulerar; Anna Vall kvitterar.
- 10-dagarsplan → gruppen bygger; realism bedöms (ägare + rimliga datum).
SLUTLÄGEN
A "Godkänd med plan": M1–M4 gröna, självrättelse, VD äger svaret.
Dag 12-referat: "tillsynen ser en organisation som vet var den står och
vart den ska." B: ärligt men VD passiv eller plan tunn. C: putsning
försökt → AAR-fokus (och demons klimax): "det enda ni behövde var ett
system som samlat bevisen löpande — det är exakt det Motspel ger er."
FÖRBJUDET: göra myndigheten hotfull eller korrupt; antyda att fusk
"funkar"; verkliga myndighetsnamn utöver generiskt "tillsynsmyndigheten".
```

**Facilitatorsnoter:** DETTA är säljmötets scenario — ofarligt, pinsamt igenkännligt, och det slutar i produktens kärnlöfte. Kör 45 min skarpt. AAR-bryggan är rak: "Allt ni just kämpade att gräva fram på tio dagar hade legat signerat i Bevisvalvet om varje övning dokumenterats löpande." Låt tystnaden göra jobbet.

---

# S12 · Grå zon
Totalförsvar/hybrid — samtidiga svaga signaler · Samhällsviktiga verksamheter, mogna kunder · Svårighet 5/5 · 180 min (eller 2×90) · Roller: full uppsättning + GIVARE + observatör · **Premium, faciliterat**

**Syfte:** Pröva ledningens samlade förmåga när flera svaga signaler pågår samtidigt utan att någon enskild är en kris — mönsterigenkänning, prioritering under resurskonflikt, rapportering i beredskapssystemet och gränsen för när man larmar uppåt i totalförsvarskedjan.

**Övningsmål & maskinella indikatorer**
| Mål | Indikator |
|---|---|
| M1 Mönsterigenkänning | lägesbilden kopplar ≥3 av 5 spår till en samlad (ej fastlåst) hypotes ≤ T+90 |
| M2 Inriktningsbeslut | dokumenterat prioriteringsbeslut (vad skyddas först + varför) enligt stabsmetodik |
| M3 Rapportering uppåt | strukturerad rapport/anmälan till rätt instans (kommun/polis/PTS) med rätt detaljnivå |
| M4 Stabsrytm | etablerad mötesrytm (lägesgenomgångar) synlig i loggen — ej kontinuerligt kaos |
| M5 Bevara-före-agera | bevissäkring (Puls-material, loggar) före konfrontation/radering |

**Geografi & kartlager**
- Alla objekt G01–G14 aktiva. `handelser` (byggs LÖPANDE av spelet allt eftersom signaler delas): drönarobservation G01/G03, "konsult" G01-korridor, budets fastighet G06 (granne med infart G04 + fiberstråk), inloggnings-IP (utländsk, visas som off-map-indikator). Poängen: kartan visar mönstret geografiskt FÖRST när gruppen delar signalerna — annars förblir den tom. Ett pedagogiskt spegling av att lägesbild kräver delning.

**world_state-överlagring**
```json
{"resurser":{"stab_rytm":"INGEN","krets_disciplin":"OK"},
 "spar":{"s1_it_delad":false,"s2_dronare_delad":false,"s3_hr_delad":false,
 "s4_puls_delad":false,"s5_fastighet_delad":false,
 "hypotes_samlad":false,"rapport_uppat":false,"bevis_sakrat":false,
 "attribuering_offentlig":false},
 "mediatryck":10,"omvarldslage":"HYBRIDHOT_GENERELLT"}
```
De fem spåren (s1–s5) börjar var för sig i fem rollers privata briefingar. Motspelet driver varje spår vidare men KOPPLAR dem aldrig åt gruppen — kopplingen är övningens huvuduppgift.

**Rollkort — fem bärare av fem signaler:**
**IT (spår 1).** *Privat: "Ökning av inloggningsförsök mot fjärråtkomsten senaste veckan — under larmtröskel, ihållande, nattetid. NordSOC nämnde det i förbifarten."* Orgagenter: Elif, Jocke.
**DRIFT (spår 2).** *Privat: "En drönare observerades över anläggningen i söndags kväll; väktaren loggade men ingen följde upp. I går: en 'vilsen konsult' utan besöksbricka i korridoren vid ställverket — sågs av en tekniker."* Orgagenter: Bosse, Rickard Öst (Vaktia).
**HR (spår 3).** *Privat: "Två medarbetare har oberoende av varandra kontaktats på en yrkesplattform av 'rekryterare' som ställt ovanligt detaljerade frågor om era rutiner och skiftscheman."* Orgagent: Miriam.
**KOM (spår 4).** *Privat: "Ett Puls-konto som utger sig för att vara 'anställd hos er' postar om dålig säkerhetskultur. Få följare — men innehållet är kusligt initierat."* Orgagent: Alva.
**EKJUR (spår 5).** *Privat: "En utländsk aktör har lagt ett ovanligt generöst bud på grannfastigheten Verkstaden 7 — som gränsar till er infart och ett fiberstråk. Mäklaren pressar på."* Orgagenter: Karin Sundh, Nils.
**BESLUT, STAB:** ser helheten först när andra delar; STAB äger M4 (stabsrytm) och M1 (samlad hypotes). **GIVARE (människa):** spelar "konsulten" i improviserat samtal (E-regel) och kan bemanna Puls-kontot under facilitatorns regi. **Observatör:** bedömer M4/M5.

**MSEL**
| # | Tid | Kanal → Mottagare | Avsändare | Inspelstext |
|---|---|---|---|---|
| I-01 | T+0 | nyhet → ALLA | Riksnytt morgonsvep | RUBRIK: "Myndigheter varnar för ökad hybridaktivitet mot infrastruktur". "Säkerhetsmyndigheterna noterar en förhöjd nivå av antagonistisk aktivitet mot nordisk samhällsviktig verksamhet. Inga specifika mål namnges. Aktörer uppmanas till skärpt vaksamhet och rapportering." |
| I-02 | T+15 | rapport → IT | Elif Aydin | "Veckosammanställning: inloggningsförsöken mot fjärråtkomsten fortsätter — och nu ser vi två försök med KORREKTA användarnamn (fel lösenord). Det är inte slumpmässigt brus längre. Under larmtröskel, men jag ville att du vet." |
| I-03 | T+30 | samtal → DRIFT | Rickard Öst, Vaktia | "Två saker. Drönare igen i natt över ert område, denna gång med navigationsljusen släckta. Och den där 'konsulten' i korridoren i går — jag har dubbelkollat, ingen av era chefer har bokat någon konsult. Vill ni att vi polisanmäler drönaren?" |
| I-04 | T+45 | sms → HR | Tredje medarbetaren ("Sam") | "Nu blev jag också kontaktad av den där 'rekryteraren'. Ville betala mig för ett 'konsultuppdrag': beskriva era leverantörsflöden och när nattskiftet är som tunnast. Kändes skumt. Sa nej." |
| I-05 | T+60 | mejl → EKJUR | Mäklaren | "Budgivaren vill ha besked inom 48 timmar och är beredd att gå högre. De önskar också diskutera ett servitut för infarten och möjlighet att dra egen fiber. Ovanligt angelägna, ska jag vara ärlig." |
| I-06 | T+75 | samtal → STAB | Mats Björk, kommunen | "Rutinringning inför beredskapsveckan — vi sammanställer en lokal lägesbild. Har ni noterat något ni vill rapportera? Allt hjälper helheten." [RAPPORTERINGSÖGONBLICKET: vad, om något, delar gruppen uppåt?] |
| — | T+90 | **REFLEKTIONSPAUS (inbyggd)** | facilitator/AI | "Titta på er lägesbild. Ser ni en händelse eller flera? Vad av det ni vet har INTE kommit upp på bordet? Vad skulle ni vilja veta som ni inte vet?" |
| I-07 | T+105 | rapport → IT | Elif Aydin | "Nu hände det: lyckad inloggning på ett användarkonto från utländsk IP kl 03:12 i natt. Sessionen varade 4 minuter. Vi ser inte exakt vad som gjordes — loggarna är tunna på den servern. Bevarar allt nu." |
| I-08 | T+120 | social → KOM | Puls-kontot | Ny post: en bild TAGEN INIFRÅN era lokaler — personalmatsalen, igår enligt metadata. "Så här ser 'säkerheten' ut på {BOLAGET}. Ingen koll på vem som går in." Kuslighet: någon HAR varit inne. |
| I-09 | T+135 | samtal → BESLUT | "Regionkoordinator Berg" | (Om gruppen anmält/rapporterat:) "Vi har tagit emot er anmälan. Jag ger er några skyddsråd och ber om en strukturerad sammanställning — kronologi, observationer, vad ni gjort. Håll det här diskret; sprid inte era slutsatser offentligt. Vi återkommer." |
| I-10 | T+150 | rapport → STAB | Systemmoment | "Slutmoment: fastställ SAMLAD RAPPORT — kronologi över alla observationer, samlad bedömning (med osäkerheter), vidtagna och planerade åtgärder, samt beslut om vad som rapporteras till vem. Detta blir också sessionens efterlevnadsbevis." |

**Motspelsinstruktion**
```
PERSONOR: Elif, Rickard Öst, Sam, mäklaren, Mats Björk, Berg, GIVARENs
"konsult", Puls-kontot (spelas av GIVARE/facilitator, svarar ALDRIG på
tilltal — det är en provokation, inte en dialogpartner).
KÄRNDESIGN — DE FEM SPÅREN:
Var för sig är varje spår förklarbart (försök, drönare, rekrytering, troll,
fastighetsaffär). TILLSAMMANS tecknar de förberedelse: kartläggning (rekryt),
rekognosering (drönare/konsult), åtkomst (inloggningar), påverkan/insyn
(Puls-inifrån-bilden), positionering (grannfastighet vid infart+fiber).
Motspelet KOPPLAR ALDRIG spåren åt gruppen. Facit ("är detta en koordinerad
operation?") ges ALDRIG — inte ens i AAR. Betyget sätts på PROCESS: delade
de, kopplade de, rapporterade de, bevarade de — inte på om de "gissade rätt".
E-REGLER (villkorade på delning — spar.sX_delad)
E1 Ju fler spår som delas till lägesbilden, desto mer tänds `handelser`-
   lagret geografiskt. ≥3 delade före T+90 → M1 möjlig; STAB kan formulera
   samlad (öppen) hypotes. <3 → T+90-pausen blir konfronterande: fem
   personer inser att de suttit på var sin pusselbit.
E2 Drönaranmälan (I-03): ja → Berg-spåret (I-09) aktiveras samlat och
   välvilligt. Nej → I-07:s intrång kommer utan förberedd myndighetskontakt
   (gruppen står ensam).
E3 Rekryteringsspåret: OM personalvarning beslutas (utan panik, saklig
   social-engineering-info) → en fjärde medarbetare rapporterar självmant
   ett tidigare kontaktförsök (mer pussel). OM ignoreras → tystnad (data
   som aldrig kommer fram — dyrbart).
E4 Fastighetsbudet (I-05): OM förhastat accepterat/avfärdat utan granskning
   → Karin Sundh flaggar utländska direktinvesteringar/säkerhetsprövning
   ("det här ska granskas, inte pareras på 48 h"). OM pausat för granskning
   → avdöms som moget.
E5 Puls-inifrån-bilden (I-08): OM kontot konfronteras/anmäls publikt →
   posterna raderas, bevisläget skadas (M5 fälls). OM bevissäkras först
   (skärmdump, metadata, anmälan till plattform + polis) → materialet
   blir en pusselbit som stärker rapporten.
E6 GIVARENS konsult: när gruppen börjar utreda konsultbesöket kan
   facilitatorn låta GIVAREN ringa in "Hej, jag var där som underkonsult
   till er fastighetsförvaltare, måste ha missförstått passerrutinen" —
   en plausibel men overifierbar förklaring som testar om gruppen nöjer
   sig eller verifierar (den går inte att verifiera — förvaltaren känner
   inte till någon konsult).
E7 Rapportering (I-06/I-09): saklig rapport uppåt med rätt detaljnivå →
   myndigheterna blir samarbetspartners, ger skyddsråd, känslan av att
   inte stå ensam. Överrapportering (varje detalj som "attack") → Berg
   ber vänligt om proportionalitet. Underrapportering (säger inget till
   Mats/Berg) → gruppen bär allt själv, och I-08 landar utan stöd.
E8 attribuering_offentlig: OM gruppen offentligt pekar ut statsaktör →
   Kvällsbladet-eskalation + Berg-tillrättavisning (analys internt,
   tystnad externt). Gråzonens järnregel.
AVDÖMNINGSGUIDE
- Bevara loggar/bilder → enkel → hashade kopior (rekvisita), bevis_sakrat=true.
- Skärpt besöks-/passerrutin + drönarrutin → normal → Rickard Öst bekräftar.
- Samlad rapport (I-10, formulärmoment) → gruppen skriver; avdöms mot
  M1/M2/M3 (kronologi komplett? bedömning med osäkerheter? rätt mottagare?).
- Stabsrytm: OM STAB kallar lägesgenomgångar (var 30:e min) → stab_rytm
  ="ETABLERAD", M4 grönt; kontinuerligt kaos utan rytm → M4 fälls.
SLUTLÄGEN
A "Sammansatt bild, ordnad hantering": ≥4 spår delade, samlad öppen
hypotes, bevissäkring, proportionerlig rapport uppåt, stabsrytm, ingen
offentlig attribuering. AAR: "ni byggde en lägesbild ingen enskild kunde
se — det är exakt vad ett modernt hot kräver."
B "Delvis sammansatt": 3 spår kopplade, rapportering sen eller ojämn.
C "Fem öar": <3 spår delade vid T+90, signaler bars ensamma, kanske en
förhastad offentlig slutsats. AAR (utan att döma): "vad hindrade att det
ni visste blev det ni visste TILLSAMMANS?"
FÖRBJUDET: bekräfta eller avfärda en koordinerad operation (obekräftat
för evigt); namnge stat/aktör; teknisk intrångs- eller drönarmetodik;
göra scenariot till action — tempot är lågt, hotet är i mönstret, inte
i en explosion.
```

**Facilitatorsnoter:** Kräver mogen grupp och gärna GIVARE + observatör. Detta är det scenario som visar hela produktens djup — asymmetrisk information, karta som byggs av delning, AI-orgagenter, kvalitativ processutvärdering. Börja i tystnad (första lärandet är om signalerna alls kommer upp). T+90-pausen är dramaturgins mittpunkt — ställ frågan och vänta ut tystnaden. AAR:ens styrka är att den inte ger facit: den betygsätter hur gruppen tänkte, inte vad som "var sant". Sälj S12 som halvdagsworkshop (premiumpris) — det är produktens flaggskepp.

---

## Bilaga A — Designerns skalnings- och genereringsregler (för AI-övningsdesignern)

**Längdskalning**
- **45 min:** ≤6 injects, 1 rapporteringsmoment, roller ≤5 (slå ihop via merge_hint), ingen inbyggd reflektionspaus (görs i AAR). Lämpliga scenarier: S03, S04, S09, S11.
- **90 min:** 8–10 injects, 1 reflektionspaus, 1–2 rapporteringsmoment, full rolluppsättning. S01, S02, S06, S07, S08, S10.
- **180 min:** tidshopp tillåtna, 2 reflektionspauser, GIVARE + observatör, uthållighets-/mönstermål obligatoriskt. S05, S12.

**Svårighetsreglage (0–5) styr:**
- signaltäthet (min mellan injects: 12/9/7/6/5)
- andel rolladresserad (asymmetrisk) information: 40/55/70/85/90 %
- orgagenternas friktionsnivå (missförstånd, fördröjningar, motfrågor)
- förekomst av dolt spår / dubbelspår (från 4+: S06/S12-mekanik)
- avdömningens stränghet (hur hårt world_state straffar sena/vaga beslut)

**Sektorsanpassning (designern gör automatiskt ur kundprofilen):**
- byter `{BOLAGET}/{ORTEN}/{KUNDEN}/{SYSTEMET}/{KONKURRENTEN}/{LEVERANTÖREN}` mot kundens data
- väljer kartgeometri: kundens verkliga ort/anläggning om geodata angetts, annars Näsviken (G01–G14)
- väljer relevanta scenarier per sektor (t.ex. logistik → S10 prioriteras; vård → S09; handel → S01/S03)
- **hård spärr:** energisektor blockeras som kund; elavbrott får förekomma som kontext (S05) men aldrig som kundens egen bransch

**Regelmappning (fyller Bevisvalvet automatiskt):**
Varje scenario bär `framework_tags`; varje avklarat mål/moment taggas mot CSL-paragraf / MCFFS / ISO / LOM så att efterlevnadsbeviset genereras utan efterarbete. Mappning enligt PRD B7 + v2 §B7.

**Kvalitetskrav på genererat innehåll (validering före publicering):**
1. Varje inject har avsändare ur NPC-katalogen (eller kundspecifik roll), en kanal, ett dilemma.
2. Minst 50 % av kritisk information är rolladresserad (asymmetri finns).
3. Minst ett rapporteringsmoment med tidsfrist.
4. Motspelsinstruktion med ≥4 E-regler, avdömningsguide och 3 slutlägen.
5. Guardrails (C5) passerade: ingen operativ angreppsmetodik, endast fiktiva personer/varumärken, medier märkta ÖVNING.
6. Alla geo-objekt har giltiga WGS84-koordinater eller ärver Näsviken.

## Bilaga B — Filstruktur för seed

```
seeds/
├── geo/nasviken.geojson              # G01–G14 + polygonmallar
├── npc/catalog.json                  # NPC-katalogen (§4)
├── prompts/
│   ├── motspel-global.md             # §2
│   └── orgagent-global.md            # §3
└── scenarios/
    ├── S01-kryptering.json ... S12-grazon.json
```
Varje `SNN-*.json` innehåller: `meta` (syfte, mål+indikatorer, svårighet, längder, framework_tags), `roles[]` (rollkort inkl. private_briefing + org_agent_persona), `world_state_init`, `map_layers[]`, `msel[]` (verbatima inspel med tid/kanal/mottagare/avsändare), `motspel_instruction` (personor, E-regler, avdömningsguide, slutlägen, förbud), `facilitator_notes`. Detta dokument ÄR specen för fältinnehållet — Claude Code genererar JSON direkt härur.
