import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE, askModel, MODELS } from './models.ts';

test('asks the chosen model and works out what was used', async () => {
  let asked: unknown[] = [];
  const out = { choices: [{ message: { content: '{"items":[]}' } }], usage: { prompt_tokens: 1500, completion_tokens: 400 } };
  const r = await askModel(async (...a) => { asked = a; return out; }, 'qwen', 'What food?', 'data:image/jpeg;base64,/9j/AA');
  assert.equal(asked[0], MODELS.qwen.id);
  assert.match(JSON.stringify(asked[1]), /image_url.*\/9j\/AA/);
  assert.equal(r.text, '{"items":[]}');
  assert.equal(Math.round(r.neurons!), 178);
});
test('copes with missing usage and empty replies', async () => {
  assert.equal((await askModel(async () => ({ response: { items: [] } }), ACTIVE, '', '')).neurons, null);
  await assert.rejects(askModel(async () => ({ choices: [{ message: { content: null } }] }), ACTIVE, '', ''), /Empty reply/);
});
