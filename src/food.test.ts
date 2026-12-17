import test from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, foodsFromScan, formatNumber, mealAt, nutritionFor, parseAmount, searchFoods, total, type Entry } from './food.ts';
import { FOODS } from './foods.ts';

const find = (name: string) => FOODS.find((f) => f.name === name)!;
const entry = (name: string, amount: number, unit: number): Entry =>
  ({ id: name, meal: 'lunch', food: find(name), amount, unit: find(name).units[unit] });

test('amounts convert to calories', () => {
  const rice = find('White rice, cooked');
  assert.equal(nutritionFor(rice, 200, rice.units[0]).kcal, 260);
  const egg = find('Egg, boiled');
  assert.equal(nutritionFor(egg, 2, egg.units[1]).kcal, 155);
});
test('a meal adds up', () => {
  const t = total([entry('White rice, cooked', 200, 0), entry('Chicken breast, cooked', 150, 0)]);
  assert.equal(t.kcal, 507.5);
  assert.ok(Math.abs(t.protein - 51.9) < 1e-9);
  assert.equal(total([]).kcal, 0);
});
test('every food is complete and its calories agree with its nutrients', () => {
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length);
  for (const f of FOODS) {
    const { kcal, protein, carbs, fat } = f.per100;
    for (const n of [kcal, protein, carbs, fat, ...f.units.map((u) => u.grams)]) assert.ok(Number.isFinite(n), f.name);
    const fromNutrients = protein * 4 + carbs * 4 + fat * 9;
    assert.ok(Math.abs(fromNutrients - kcal) <= Math.max(15, kcal * 0.12), `${f.name}: ${kcal} vs ${fromNutrients}`);
  }
});
test('search, dates and number format', () => {
  assert.deepEqual(searchFoods(FOODS, 'rice white').map((f) => f.name), ['White rice, cooked']);
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(mealAt(new Date(2026, 0, 5, 8)), 'breakfast');
  assert.equal(mealAt(new Date(2026, 0, 5, 23)), 'snack');
  assert.equal(formatNumber(1234.6), '1,235');
});
test('typed amounts', () => {
  const g = { label: 'g', grams: 1 };
  assert.deepEqual(parseAmount('1,5', g), { amount: 1.5 });
  assert.deepEqual(parseAmount('.5', g), { amount: 0.5 });
  for (const bad of ['', '0', 'abc', '-2', '9999']) assert.ok('error' in parseAmount(bad, g), bad);
});
test('scanned foods use our numbers when known', () => {
  const x = { kcal: 999, protein: 1, carbs: 1, fat: 1, piece: { label: 'samosa', grams: 60 } };
  const [rice, samosa] = foodsFromScan([{ ...x, name: 'white rice, COOKED' }, { ...x, name: 'Samosa' }], FOODS);
  assert.equal(rice.per100.kcal, 130);
  assert.equal(samosa.estimated, true);
  assert.deepEqual(samosa.units.map((u) => u.label), ['g', 'samosa']);
});
