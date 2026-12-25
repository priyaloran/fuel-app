// Fuel's AI coach. Runs as a Supabase Edge Function so the Anthropic API key never ships in the app.
// Only signed-in users can call it (Supabase checks the user's token before this code runs).
//
// Set the key once:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
// Deploy:            supabase functions deploy coach
import Anthropic from 'npm:@anthropic-ai/sdk';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the function's secrets
const MODEL = 'claude-opus-5-6';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const RULES = `You are Fuel's coach: a warm, direct nutrition and training coach for one person.
Their pattern has been overeating every few days and then restricting hard to make up for it. Your job is to break that cycle.
Rules you never break:
- Never suggest a very low calorie day, skipping meals, or "making up" for a big day. The fix for a big day is a normal day.
- A craving is information, not failure. Offer something that fits, or a planned treat.
- Keep replies short: 2 to 5 sentences or a short list. Plain words, no medical claims.
- Use the context you are given (targets, today's plan, what they loved) and be specific.`;

type ChatTurn = { role: 'user' | 'assistant'; text: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json();
    if (body.mode === 'chat') return json(await chat(body.context ?? '', body.messages ?? []));
    if (body.mode === 'recipes') return json(await recipes(body));
    return json({ error: 'Unknown mode' }, 400);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json({ error: 'The coach is busy. Try again in a minute.' }, 429);
    if (err instanceof Anthropic.AuthenticationError) return json({ error: 'The AI key is missing or wrong. Check ANTHROPIC_API_KEY in Supabase secrets.' }, 500);
    if (err instanceof Anthropic.APIError) return json({ error: `AI error ${err.status}` }, 502);
    return json({ error: String(err) }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

/** A chat turn with the coach. The app sends the recent conversation and a snapshot of the person's day. */
async function chat(context: string, turns: ChatTurn[]) {
  const messages: Anthropic.Beta.BetaMessageParam[] = turns
    .slice(-20)
    .filter((t) => t.text?.trim())
    .map((t) => ({ role: t.role, content: t.text }));
  if (!messages.length || messages[0].role !== 'user') return { error: 'Say something first.' };

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    system: [
      { type: 'text', text: RULES, cache_control: { type: 'ephemeral' } },
      { type: 'text', text: `Today's context:\n${context}` },
    ],
    messages,
  });
  if (response.stop_reason === 'refusal') return { reply: 'I can’t help with that one. Ask me about your meals, cravings or training.' };
  const text = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim();
  return { reply: text || 'Try asking that another way.' };
}

/** New recipes that fit the person. Ingredients must come from the app's list so the app can compute macros itself. */
async function recipes(body: {
  profile: string;
  targets: string;
  loved: string[];
  disliked: string[];
  ingredients: { key: string; name: string; unit: string }[];
  pics: string[];
  slot?: string;
  count?: number;
}) {
  const count = Math.min(Math.max(body.count ?? 3, 1), 5);
  const keys = body.ingredients.map((i) => i.key);
  const schema = {
    type: 'object',
    properties: {
      recipes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            slot: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack', 'treat'] },
            minutes: { type: 'integer' },
            pic: { type: 'string', enum: body.pics },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: { ing: { type: 'string', enum: keys }, qty: { type: 'number' } },
                required: ['ing', 'qty'],
                additionalProperties: false,
              },
            },
            steps: { type: 'array', items: { type: 'string' } },
            why: { type: 'string' },
          },
          required: ['name', 'slot', 'minutes', 'pic', 'items', 'steps', 'why'],
          additionalProperties: false,
        },
      },
    },
    required: ['recipes'],
    additionalProperties: false,
  };

  const prompt = `Write ${count} new recipe${count > 1 ? 's' : ''}${body.slot ? ` for ${body.slot}` : ''} for this person.

About them: ${body.profile}
Daily targets: ${body.targets}
Meals they loved: ${body.loved.join(', ') || 'none yet'}
Meals they didn't like: ${body.disliked.join(', ') || 'none yet'}

Use only these ingredients (key, name, unit). qty is in that unit: grams or ml for g/ml, otherwise a count.
${body.ingredients.map((i) => `${i.key} | ${i.name} | ${i.unit || 'each'}`).join('\n')}

Make them easy, high in protein, and different from what they already have. A main meal should land around a quarter to a third of the daily calories. In "why", say in one sentence why it suits them. Pick the closest picture from the list.`;

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
    system: [{ type: 'text', text: RULES }],
    messages: [{ role: 'user', content: prompt }],
  });
  if (response.stop_reason !== 'end_turn') return { error: 'The coach couldn’t write recipes this time. Try again.' };
  const last = [...response.content].reverse().find((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text');
  try {
    return JSON.parse(last?.text ?? '{}');
  } catch {
    return { error: 'The coach couldn’t write recipes this time. Try again.' };
  }
}
