// Designer-läge: producerar en redigerbar workshopplan med tool use mot
// knowledge_patterns. Anropas från /app/new.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/cors.ts';

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const MODEL = 'claude-sonnet-4-5';

const SYSTEM = `Du är en erfaren facilitator och pedagogisk designer.
Du tar emot ett syfte och producerar en workshopplan på svenska.
Du har tillgång till ett bibliotek med facilitation patterns via verktyget
search_patterns. Använd det för att hitta lämpliga övningar innan du planerar.
Du producerar struktur, inte fluff. Ställ klargörande frågor bara när svaret
väsentligt skulle förändra valet av övningar.
När du har tillräckligt med information anropar du submit_plan med en
genomtänkt plan. Varje moment ska ha en module_kind som är en av:
content, poll, wordcloud, opentext, ranking.`;

const tools = [
  {
    name: 'search_patterns',
    description:
      'Sök facilitation-mönster i biblioteket. Returnerar kandidater att välja bland.',
    input_schema: {
      type: 'object',
      properties: {
        purpose: {
          type: 'string',
          enum: ['divergence', 'convergence', 'decision', 'check-in', 'reflection'],
        },
        max_duration_min: { type: 'number' },
        group_size: { type: 'number' },
      },
      required: ['purpose'],
    },
  },
  {
    name: 'submit_plan',
    description: 'Lämna den färdiga, redigerbara workshopplanen.',
    input_schema: {
      type: 'object',
      properties: {
        moments: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              duration_min: { type: 'number' },
              purpose: { type: 'string' },
              pattern_id: { type: 'string' },
              module_kind: {
                type: 'string',
                enum: ['content', 'poll', 'wordcloud', 'opentext', 'ranking'],
              },
              facilitator_note: { type: 'string' },
              participant_prompt: { type: 'string' },
            },
            required: ['title', 'duration_min', 'purpose', 'module_kind'],
          },
        },
        rationale: { type: 'string' },
        clarifying_questions: { type: 'array', items: { type: 'string' } },
      },
      required: ['moments', 'rationale'],
    },
  },
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { workshop_id, user_feedback } = await req.json();
    if (!workshop_id) return json({ error: 'workshop_id saknas' }, 400);
    if (!ANTHROPIC_API_KEY) return json({ error: 'ANTHROPIC_API_KEY saknas' }, 500);

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { data: workshop, error } = await supabase
      .from('workshops')
      .select('*')
      .eq('id', workshop_id)
      .single();
    if (error || !workshop) return json({ error: 'Workshop hittades inte' }, 404);

    async function searchPatterns(input: Record<string, unknown>) {
      let query = supabase
        .from('knowledge_patterns')
        .select(
          'id,name,purpose,description,duration_min,duration_max,group_size_min,group_size_max,energy,module_kind,source',
        )
        .eq('purpose', input.purpose as string);
      if (typeof input.max_duration_min === 'number') {
        query = query.lte('duration_min', input.max_duration_min);
      }
      const { data } = await query.limit(8);
      return data ?? [];
    }

    const prompt = `Syfte: ${workshop.purpose ?? '(ej angivet)'}
Titel: ${workshop.title}
Antal deltagare: ${workshop.participants_count ?? 'okänt'}
Längd: ${workshop.duration_min ?? 'okänd'} minuter
Kontext: ${workshop.context ?? 'okänd'}
${
      workshop.plan
        ? `\nBefintlig plan att förbättra:\n${JSON.stringify(workshop.plan)}`
        : ''
    }${user_feedback ? `\n\nAnvändarens feedback att ta hänsyn till: ${user_feedback}` : ''}`;

    const messages: unknown[] = [{ role: 'user', content: prompt }];
    let plan: Record<string, unknown> | null = null;

    for (let i = 0; i < 6; i++) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 3000,
          system: SYSTEM,
          tools,
          messages,
        }),
      });
      if (!res.ok) {
        return json({ error: `Anthropic-fel: ${await res.text()}` }, 502);
      }
      const data = await res.json();
      messages.push({ role: 'assistant', content: data.content });

      const toolUses = (data.content ?? []).filter(
        (c: { type: string }) => c.type === 'tool_use',
      );
      if (toolUses.length === 0) break;

      const submit = toolUses.find(
        (t: { name: string }) => t.name === 'submit_plan',
      );
      if (submit) {
        plan = submit.input;
        break;
      }

      const results = [];
      for (const t of toolUses) {
        const out =
          t.name === 'search_patterns' ? await searchPatterns(t.input) : [];
        results.push({
          type: 'tool_result',
          tool_use_id: t.id,
          content: JSON.stringify(out),
        });
      }
      messages.push({ role: 'user', content: results });
    }

    if (!plan || !Array.isArray(plan.moments)) {
      return json({ error: 'Agenten producerade ingen giltig plan' }, 502);
    }

    const clarifying = Array.isArray(plan.clarifying_questions)
      ? plan.clarifying_questions
      : [];
    const savedPlan = { moments: plan.moments, rationale: plan.rationale ?? '' };

    await supabase
      .from('workshops')
      .update({ plan: savedPlan })
      .eq('id', workshop_id);

    return json({ plan: savedPlan, clarifying_questions: clarifying });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
