// Builder-läge: deterministisk ETL från workshops.plan till slides-rader.
// Ingen LLM behövs — bara en mappning från plan till slides.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const VALID_KINDS = ['content', 'poll', 'wordcloud', 'opentext', 'ranking'];

interface Moment {
  title?: string;
  module_kind?: string;
  facilitator_note?: string;
  participant_prompt?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { workshop_id } = await req.json();
    if (!workshop_id) return json({ error: 'workshop_id saknas' }, 400);

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: workshop, error } = await supabase
      .from('workshops')
      .select('id,plan')
      .eq('id', workshop_id)
      .single();
    if (error || !workshop) return json({ error: 'Workshop hittades inte' }, 404);

    const moments: Moment[] = workshop.plan?.moments ?? [];
    if (moments.length === 0) {
      return json({ error: 'Planen saknar moment' }, 400);
    }

    // Ersätt befintliga slides så bygget är idempotent.
    await supabase.from('slides').delete().eq('workshop_id', workshop_id);

    const rows = moments.map((m, index) => {
      const kind = VALID_KINDS.includes(m.module_kind ?? '')
        ? m.module_kind
        : 'content';
      const needsOptions = kind === 'poll' || kind === 'ranking';
      return {
        workshop_id,
        position: index,
        kind,
        title: m.title ?? `Moment ${index + 1}`,
        body: m.participant_prompt ?? m.facilitator_note ?? null,
        config: needsOptions ? { options: [] } : {},
      };
    });

    const { error: insertError } = await supabase.from('slides').insert(rows);
    if (insertError) return json({ error: insertError.message }, 500);

    await supabase
      .from('workshops')
      .update({ status: 'ready' })
      .eq('id', workshop_id);

    return json({ ok: true, count: rows.length });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
