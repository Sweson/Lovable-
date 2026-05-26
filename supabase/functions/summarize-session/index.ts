// Summary-läge: läser alla svar för en session och producerar en
// sammanfattning med teman, beslut och action items.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const MODEL = 'claude-sonnet-4-5';

const SYSTEM = `Du är en facilitator som sammanfattar en genomförd workshop.
Skriv på svenska i markdown. Strukturera med rubriker: ## Teman,
## Beslut, ## Action items. Action items ska vara konkreta och minst tre
till antalet om underlaget tillåter. Var koncis och trogen mot deltagarnas svar.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { session_id } = await req.json();
    if (!session_id) return json({ error: 'session_id saknas' }, 400);
    if (!ANTHROPIC_API_KEY) return json({ error: 'ANTHROPIC_API_KEY saknas' }, 500);

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: session } = await supabase
      .from('sessions')
      .select('id,workshop_id')
      .eq('id', session_id)
      .single();
    if (!session) return json({ error: 'Session hittades inte' }, 404);

    const [{ data: slides }, { data: responses }, { data: workshop }] =
      await Promise.all([
        supabase
          .from('slides')
          .select('id,title,kind,position')
          .eq('workshop_id', session.workshop_id)
          .order('position', { ascending: true }),
        supabase.from('responses').select('slide_id,payload').eq('session_id', session_id),
        supabase
          .from('workshops')
          .select('title,purpose')
          .eq('id', session.workshop_id)
          .single(),
      ]);

    const grouped = (slides ?? [])
      .map((s: { id: string; title: string; kind: string }) => {
        const items = (responses ?? [])
          .filter((r: { slide_id: string }) => r.slide_id === s.id)
          .map((r: { payload: unknown }) => JSON.stringify(r.payload));
        if (items.length === 0) return null;
        return `### ${s.title} (${s.kind})\n${items.join('\n')}`;
      })
      .filter(Boolean)
      .join('\n\n');

    if (!grouped) {
      return json({ error: 'Inga svar att sammanfatta' }, 400);
    }

    const prompt = `Workshop: ${workshop?.title ?? ''}
Syfte: ${workshop?.purpose ?? ''}

Deltagarnas svar per moment:
${grouped}`;

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2000,
        system: SYSTEM,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    if (!res.ok) return json({ error: `Anthropic-fel: ${await res.text()}` }, 502);

    const data = await res.json();
    const summary = (data.content ?? [])
      .filter((c: { type: string }) => c.type === 'text')
      .map((c: { text: string }) => c.text)
      .join('\n')
      .trim();

    await supabase.from('sessions').update({ summary }).eq('id', session_id);

    return json({ summary });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
