// The free photo models the server can use. To change the one the app uses, change ACTIVE.

// price: Cloudflare "neurons" per million tokens read and written (checked 2026-12-16).
export const MODELS = {
  gemma: { label: 'Gemma 4 26B', id: '@cf/google/gemma-4-26b-a4b-it', price: { read: 9091, write: 27273 } },
  qwen: { label: 'Qwen 3.8 27B', id: '@cf/qwen/qwen3.8-27b', price: { read: 40909, write: 290909 } },
} as const;
export type ModelKey = keyof typeof MODELS;

export const ACTIVE: ModelKey = 'gemma';
export const FREE_NEURONS_PER_DAY = 10_000;

type Output = {
  choices?: { message?: { content?: string | null } }[];
  response?: unknown;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};
export type RunAI = (id: string, input: unknown) => Promise<unknown>;

/** Shows one photo to one model. Returns its answer and what it used of the free amount. */
export async function askModel(run: RunAI, key: ModelKey, prompt: string, imageUrl: string) {
  const { id, price } = MODELS[key];
  const out = (await run(id, {
    messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: imageUrl } }] }],
    max_completion_tokens: 1500,
    temperature: 0.1,
    chat_template_kwargs: { enable_thinking: false },
  })) as Output;
  const answer = out.choices?.[0]?.message?.content ?? out.response;
  if (!answer) throw new Error('Empty reply');
  const read = out.usage?.prompt_tokens, write = out.usage?.completion_tokens;
  return {
    text: typeof answer === 'string' ? answer : JSON.stringify(answer),
    neurons: read === undefined || write === undefined ? null : (read * price.read + write * price.write) / 1e6,
  };
}
