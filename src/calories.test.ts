import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePlan, checkBody, cmToFeet, feetToCm, kgToLb, lbToKg, readNumber, restingCalories, type Profile } from './calories.ts';

const man: Profile = { name: '', sex: 'male', age: 30, heightCm: 180, weightKg: 80, activity: 'moderate', goal: 'maintain', units: 'metric' };

test('resting calories match the formula worked out by hand', () => {
  assert.equal(restingCalories(man), 1780); // 800 + 1125 - 150 + 5
  assert.equal(restingCalories({ sex: 'female', age: 30, heightCm: 165, weightKg: 60 }), 1320.25);
});
test('maintenance and goal targets', () => {
  assert.deepEqual(calculatePlan(man), { resting: 1780, maintenance: 2760, target: 2760, note: null }); // 2759
  assert.equal(calculatePlan({ ...man, goal: 'lose' }).target, 2350); // 2345.15
  assert.equal(calculatePlan({ ...man, goal: 'gain' }).target, 3030); // 3034.9
});
test('target never drops below the minimum', () => {
  const p = calculatePlan({ ...man, sex: 'female', age: 60, heightCm: 155, weightKg: 55, activity: 'sedentary', goal: 'lose' });
  assert.equal(p.target, 1200);
  assert.equal(p.note, 'minimum');
});
test('no calorie cut for someone underweight', () => {
  const p = calculatePlan({ ...man, weightKg: 55, goal: 'lose' });
  assert.equal(p.target, p.maintenance);
  assert.equal(p.note, 'underweight');
});
test('unit conversion', () => {
  assert.ok(Math.abs(lbToKg(kgToLb(72.5)) - 72.5) < 1e-9);
  assert.deepEqual(cmToFeet(feetToCm(5, 11)), { ft: 5, inches: 11 });
  assert.deepEqual(cmToFeet(182.5), { ft: 6, inches: 0 });
});
test('typed numbers and limits', () => {
  assert.equal(readNumber(' 72,5 '), 72.5);
  for (const bad of ['', 'abc', '-5', '1.2.3']) assert.ok(Number.isNaN(readNumber(bad)));
  assert.deepEqual(checkBody(30, 180, 80), {});
  assert.deepEqual(Object.keys(checkBody(17, NaN, 5)), ['age', 'height', 'weight']);
});
