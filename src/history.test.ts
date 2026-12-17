import test from 'node:test';
import assert from 'node:assert/strict';
import type { Day } from './food.ts';
import { addDays, dayResult, isDayKey, weekDays, weekLabel, weekResult, weekStart } from './history.ts';

const ate = (kcal: number, maintenance: number | null = 2000): Day => ({
  maintenance,
  entries: kcal ? [{ id: 'a', meal: 'lunch', amount: 100, unit: { label: 'g', grams: 1 }, food: { id: 'x', name: 'X', units: [], per100: { kcal, protein: 0, carbs: 0, fat: 0 } } }] : [],
});

test('weeks run Monday to Sunday, across months, years and clock changes', () => {
  assert.equal(weekStart('2026-12-16'), '2026-12-14');
  assert.equal(weekStart('2026-12-14'), '2026-12-14');
  assert.equal(weekStart('2026-12-20'), '2026-12-14');
  assert.equal(weekStart('2027-01-01'), '2026-12-28');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  let day = '2026-01-01';
  for (let i = 0; i < 365; i++) { const next = addDays(day, 1); assert.ok(next > day); assert.equal(addDays(next, -1), day); day = next; }
  assert.equal(day, '2027-01-01');
});
test('week names', () => {
  assert.equal(weekLabel('2026-12-14', '2026-12-16'), 'This week');
  assert.equal(weekLabel('2026-12-07', '2026-12-16'), 'Last week');
  assert.equal(weekLabel('2026-11-30', '2026-12-16'), '30 Nov to 6 Dec');
  assert.equal(weekLabel('2025-12-22', '2026-12-16'), '22 Dec to 28 Dec 2025');
});
test('adds up deficit and surplus, skipping empty days, today and the future', () => {
  const today = '2026-12-18';
  const food = [ate(1500), ate(2300), ate(0), ate(1800), ate(400), ate(0), ate(0)];
  const days = weekDays('2026-12-14').map((d, i) => dayResult(d, food[i], today));
  assert.deepEqual(days.map((d) => d.state), ['logged', 'logged', 'empty', 'logged', 'today', 'future', 'future']);
  assert.deepEqual(days.map((d) => d.under), [500, -300, null, 200, null, null, null]);
  assert.deepEqual(weekResult(days), { days: 3, under: 400, average: 1867 });
});
test('each day uses its own maintenance, and a surplus is negative', () => {
  const days = [dayResult('2026-12-07', ate(2500, 2000), '2026-12-16'), dayResult('2026-12-08', ate(2500, 2400), '2026-12-16'), dayResult('2026-12-09', ate(900, null), '2026-12-16')];
  assert.equal(weekResult(days).under, -600);
  assert.deepEqual(weekResult([]), { days: 0, under: 0, average: null });
});
test('only real dates are accepted', () => {
  assert.ok(isDayKey('2026-12-16'));
  for (const bad of ['2026-02-30', '2026-13-01', 'hello', '']) assert.ok(!isDayKey(bad));
});
