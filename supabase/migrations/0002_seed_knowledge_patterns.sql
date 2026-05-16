-- Seed: 20 facilitation patterns för Workshop Designer-agenten.
insert into knowledge_patterns
  (name, purpose, description, facilitator_instructions, participant_instructions,
   duration_min, duration_max, group_size_min, group_size_max, energy, module_kind, source, tags)
values
('1-2-4-All', 'divergence',
 'Reflektera ensam, dela i par, fördjupa i fyra, samla i helgrupp. Garanterar att alla röster hörs.',
 'Ställ en tydlig fråga. Tajma varje steg strikt.', 'Skriv först dina egna tankar, dela sedan.',
 8, 15, 4, 100, 'medium', 'opentext', 'Liberating Structures', '{divergens,idegenerering,inkludering}'),

('Dot Voting', 'convergence',
 'Deltagare fördelar ett fast antal röster över alternativ. Snabbt sätt att prioritera.',
 'Lista alternativen synligt. Ge alla lika många röster.', 'Lägg dina röster på det viktigaste.',
 3, 8, 4, 50, 'low', 'ranking', 'Gamestorming', '{prioritering,beslut}'),

('Word Cloud Check-in', 'check-in',
 'Be deltagarna beskriva sitt sinnestillstånd i ett ord. Visa som ordmoln.',
 'Be om ett ord, inte en mening.', 'Beskriv din energi med ett enda ord.',
 3, 5, 3, 200, 'low', 'wordcloud', 'Eget', '{grounding,check-in}'),

('Temperature Poll', 'check-in',
 'Snabb poll om sentiment, energi eller överenstämmelse just nu.',
 'Håll svarsalternativen få och tydliga.', 'Välj det alternativ som stämmer bäst.',
 2, 4, 3, 200, 'low', 'poll', 'Eget', '{check-in,opinion}'),

('Top 3 Ranking', 'convergence',
 'Deltagare rangordnar sina tre viktigaste val ur en lista. Vägd prioritering.',
 'Begränsa listan till 5-8 alternativ.', 'Rangordna med viktigast överst.',
 4, 8, 4, 50, 'medium', 'ranking', 'Eget', '{prioritering,beslut}'),

('Open Reflection', 'reflection',
 'Fri textreflektion på en specifik fråga. Anonymt eller namngivet.',
 'Formulera en öppen, icke-ledande fråga.', 'Skriv fritt — det finns inga fel svar.',
 5, 10, 1, 100, 'low', 'opentext', 'Eget', '{reflektion,divergens}'),

('Plus/Delta', 'reflection',
 'Vad gick bra (plus) och vad ska vi ändra (delta)? Klassiskt retrospektiv.',
 'Samla plus först, sedan delta.', 'Skriv ett plus och ett delta.',
 5, 10, 3, 30, 'low', 'opentext', 'Liberating Structures', '{retrospektiv,larande}'),

('Fist of Five', 'decision',
 'Visa 0-5 fingrar för enighet. Snabb konsensus eller blockerare-identifiering.',
 'Förklara skalan innan omröstning.', 'Rösta 0 (blockerare) till 5 (helt med).',
 2, 5, 3, 30, 'low', 'poll', 'Agile', '{beslut,konsensus}'),

('Stinky Fish', 'check-in',
 'Vad är det obekväma jag bär med mig in i mötet? Skapar psykologisk trygghet.',
 'Gå själv först för att sätta tonen.', 'Dela något du burit på inför mötet.',
 5, 10, 3, 15, 'medium', 'opentext', 'Hyper Island', '{trust,check-in}'),

('Wisest Crowd', 'convergence',
 'Samla bästa råd från gruppen på en specifik utmaning. Korta, anonyma insikter.',
 'En person delar utmaning, övriga ger råd.', 'Ge ett konkret råd i en mening.',
 8, 15, 5, 50, 'medium', 'opentext', 'Liberating Structures', '{kollektiv-intelligens}'),

('World Café', 'divergence',
 'Roterande smågruppssamtal kring flera frågor. Bygger på varandras idéer.',
 'Sätt upp bord med en fråga var, rotera grupper.', 'Bygg vidare på vad föregående grupp skrev.',
 20, 45, 12, 100, 'high', 'opentext', 'The World Café', '{divergens,dialog}'),

('Fishbowl', 'divergence',
 'En inre krets diskuterar medan en yttre lyssnar; platser byts. Fördjupar dialog.',
 'Håll inre kretsen liten, bjud in nya röster.', 'Lyssna utifrån, kliv in när du vill bidra.',
 15, 30, 8, 40, 'medium', 'opentext', 'Gamestorming', '{dialog,divergens}'),

('ORID', 'reflection',
 'Strukturerad reflektion: Objektivt, Reflektivt, Interpretativt, Beslut.',
 'Led gruppen genom de fyra nivåerna i tur.', 'Svara först på fakta, sedan känsla, sedan mening.',
 10, 20, 3, 30, 'low', 'opentext', 'ToP Facilitation', '{reflektion,beslut}'),

('Impact Effort Vote', 'decision',
 'Rangordna initiativ efter förväntad effekt. Stöd för prioriteringsbeslut.',
 'Definiera effekt tydligt innan röstning.', 'Rangordna efter störst effekt först.',
 5, 10, 4, 40, 'medium', 'ranking', 'Eget', '{prioritering,beslut}'),

('Mood Poll', 'check-in',
 'Snabb avläsning av gruppens humör med fasta alternativ.',
 'Använd 3-4 humörlägen.', 'Välj humöret som passar dig nu.',
 2, 3, 3, 200, 'low', 'poll', 'Eget', '{check-in}'),

('Hopes and Fears', 'check-in',
 'Deltagare delar förhoppningar och farhågor inför arbetet. Skapar gemensam riktning.',
 'Samla båda öppet och bekräfta dem.', 'Skriv en förhoppning eller en farhåga.',
 5, 12, 3, 50, 'medium', 'opentext', 'Hyper Island', '{check-in,trust}'),

('Min Specs', 'convergence',
 'Identifiera de minsta nödvändiga reglerna för att nå målet. Tar bort onödig komplexitet.',
 'Lista allt, stryk sedan ned till det nödvändiga.', 'Föreslå en regel som verkligen behövs.',
 10, 20, 4, 40, 'medium', 'opentext', 'Liberating Structures', '{konvergens,beslut}'),

('Silent Brainstorm', 'divergence',
 'Individuell tyst idégenerering före delning. Minskar grupptryck.',
 'Ge tyst tid innan någon delar.', 'Skriv så många idéer du kan, en per rad.',
 5, 10, 2, 50, 'medium', 'opentext', 'Gamestorming', '{divergens,idegenerering}'),

('Confidence Vote', 'decision',
 'Mät hur säker gruppen är på ett beslut eller en plan.',
 'Fråga efter att alternativ presenterats.', 'Rösta på din tilltro till planen.',
 2, 5, 3, 60, 'low', 'poll', 'Agile', '{beslut,konsensus}'),

('Closing Word', 'reflection',
 'Avsluta med ett ord per deltagare som fångar deras takeaway. Tydlig avrundning.',
 'Be om ett ord, ingen kommentar.', 'Sammanfatta din takeaway med ett ord.',
 3, 6, 3, 200, 'low', 'wordcloud', 'Eget', '{reflektion,avslutning}');
