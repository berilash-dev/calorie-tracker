import test from 'node:test';
import assert from 'node:assert/strict';
import { handle, readReply, type Deps } from './scan.ts';

const rice = { name: 'White rice, cooked', kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, piece: null };
const good: Deps = { askAI: async () => JSON.stringify({ items: [rice] }), take: async () => null };
const post = (body: unknown, headers = {}) =>
  new Request('https://x.test/scan', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
const ok = { image: '/9j/AAAA', device: 'device-123' };

test('returns the foods in a photo', async () => {
  const r = await handle(post(ok), good);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { items: [rice] });
});
test('refuses bad requests before using the AI or the limit', async () => {
  const never: Deps = { askAI: () => assert.fail(), take: () => assert.fail() };
  for (const b of ['nope', 'null', {}, { ...ok, device: 'x' }, { ...ok, image: 'iVBORw0KGgo' }]) assert.equal((await handle(post(b), never)).status, 400);
  assert.equal((await handle(post({ ...ok, image: '/9j/' + 'A'.repeat(1_000_000) }), never)).status, 413);
  assert.equal((await handle(new Request('https://x.test/scan'), never)).status, 404);
});
test('says which limit was reached', async () => {
  const at = async (pick: number) => (await handle(post(ok), { askAI: () => assert.fail(), take: async (l) => l[pick].key })).json();
  assert.deepEqual(await at(0), { error: 'your_limit' });
  assert.deepEqual(await at(2), { error: 'app_limit' });
});
test('an AI failure gives a clean error', async () => {
  for (const askAI of [async () => 'sorry', async () => { throw new Error('down'); }]) {
    const r = await handle(post(ok), { ...good, askAI });
    assert.equal(r.status, 502);
    assert.deepEqual(await r.json(), { error: 'scan_failed' });
  }
});
test('cleans up messy AI replies', () => {
  const items = [rice, { ...rice, name: 'white rice, cooked' }, { ...rice, name: '' }, { ...rice, name: 'Fake', kcal: 5000 }, null,
    { name: ' Samosa ', kcal: '260', protein: 4, carbs: 30, fat: 14, piece: { label: 'samosa', grams: 60 } }];
  const out = readReply('Here you go:\n```json\n' + JSON.stringify({ items }) + '\n```');
  assert.deepEqual(out.map((f) => f.name), ['White rice, cooked', 'Samosa']);
  assert.equal(out[1].kcal, 260);
  assert.deepEqual(readReply('{"items":[]}'), []);
});
test('only the website and the local preview get browser access', async () => {
  const allow = async (origin: string) => (await handle(post(ok, { origin }), good)).headers.get('access-control-allow-origin');
  assert.equal(await allow('http://localhost:8081'), 'http://localhost:8081');
  assert.equal(await allow('https://calorie-tracker.mealscan-app.workers.dev'), 'https://calorie-tracker.mealscan-app.workers.dev');
  assert.equal(await allow('https://evil.example'), null);
  assert.equal(await allow('https://calorie-tracker.mealscan-app.workers.dev.evil.example'), null);
});
