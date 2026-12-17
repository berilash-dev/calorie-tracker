// A private page for comparing the free models on your own meal photos.
// Run it with "npm run compare". It only runs on this computer and is never published.
import page from './compare.html';
import { askModel, FREE_NEURONS_PER_DAY, MODELS, type ModelKey, type RunAI } from './models.ts';
import { PROMPT, readReply } from './scan.ts';

export async function compare(request: Request, run: RunAI): Promise<Response> {
  const url = new URL(request.url);
  if (!['localhost', '127.0.0.1'].includes(url.hostname)) return new Response('Only available on this computer', { status: 403 });
  if (request.method === 'GET' && url.pathname === '/') {
    const models = Object.entries(MODELS).map(([key, m]) => ({ key, label: m.label }));
    return new Response(page.replace('"%SETTINGS%"', JSON.stringify({ models, free: FREE_NEURONS_PER_DAY })), { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  if (request.method !== 'POST' || url.pathname !== '/run') return new Response('Not found', { status: 404 });
  // Stops other websites open in the browser from using up the free amount.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return new Response('Not allowed', { status: 403 });

  const { model, image } = (await request.json()) as { model: ModelKey; image: string };
  if (!Object.hasOwn(MODELS, model) || typeof image !== 'string' || !image.startsWith('data:image/jpeg;base64,')) return new Response('Bad request', { status: 400 });
  const started = Date.now();
  try {
    const { text, neurons } = await askModel(run, model, PROMPT, image);
    return Response.json({ items: readReply(text), neurons, ms: Date.now() - started });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message.slice(0, 300) : 'Unknown problem' }, { status: 502 });
  }
}

export default {
  fetch: (request: Request, env: { AI: Ai }) => compare(request, (id, input) => env.AI.run(id as never, input as never)),
};
