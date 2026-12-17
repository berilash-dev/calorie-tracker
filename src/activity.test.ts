import assert from 'node:assert/strict';
import test from 'node:test';
import { activeFromTotals, caloriesToday } from './activity.ts';
import { calculatePlan, type Profile } from './calories.ts';

test('resting calories are taken out of totals, and two apps are not added together', () => {
  // 1440 resting calories a day is one a minute.
  const walk = { from: 'fit', kcal: 200, minutes: 60 }, still = { from: 'fit', kcal: 55, minutes: 60 };
  assert.equal(activeFromTotals([walk, still], 1440), 140);
  assert.equal(activeFromTotals([walk, { ...walk, from: 'watch', kcal: 260 }], 1440), 200);
  assert.equal(activeFromTotals([], 1440), null);
});

test('measured movement replaces the activity level', () => {
  const p: Profile = { name: '', sex: 'female', age: 30, heightCm: 165, weightKg: 62, activity: 'active', goal: 'maintain', units: 'metric' };
  const resting = 10 * 62 + 6.25 * 165 - 150 - 161;
  assert.equal(calculatePlan(p, 400).maintenance, Math.round((resting / 0.9 + 400) / 10) * 10);
  assert.equal(calculatePlan({ ...p, activity: 'sedentary' }, 400).maintenance, calculatePlan(p, 400).maintenance);
  assert.equal(calculatePlan(p, null).maintenance, calculatePlan(p).maintenance);
});

test('the widget counts the same calories as the app', () => {
  const p: Profile = { name: '', sex: 'female', age: 30, heightCm: 165, weightKg: 62, activity: 'light', goal: 'maintain', units: 'metric' };
  const g = { label: 'g', grams: 1 };
  const food = { id: 'x', name: 'X', per100: { kcal: 100, protein: 0, carbs: 25, fat: 0 }, units: [g] };
  const day = { entries: [{ id: 'a', meal: 'lunch' as const, food, amount: 500, unit: g }], maintenance: null };
  const plain = caloriesToday(p, day, null, '2026-12-17');
  assert.deepEqual(plain, { eaten: 500, target: calculatePlan(p).target, left: calculatePlan(p).target - 500 });
  assert.equal(caloriesToday(p, day, { date: '2026-12-17', active: 300 }, '2026-12-17').target, calculatePlan(p, 300).target);
  assert.equal(caloriesToday(p, day, { date: '2026-12-16', active: 300 }, '2026-12-17').target, calculatePlan(p, 0).target);
  assert.equal(caloriesToday(p, day, { date: '2026-12-16', active: null }, '2026-12-17').target, plain.target);
});
