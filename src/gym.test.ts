import assert from 'node:assert/strict';
import test from 'node:test';
import { addMonths, gymDays, monthRows } from './gym.ts';

const log = { '2026-12-01': true, '2026-12-02': false, '2026-12-16': true, '2026-01-31': true, '2025-12-16': true };

test('only yes days are counted, within their own month and year', () => {
  assert.equal(gymDays(log, '2026-12'), 2);
  assert.equal(gymDays(log, '2026'), 3);
  assert.equal(gymDays({}, '2026'), 0);
});

test('months move across the new year', () => {
  assert.equal(addMonths('2026-01', -1), '2025-12');
  assert.equal(addMonths('2026-12', 1), '2027-01');
});

test('a month is laid out Monday first', () => {
  const dec = monthRows('2026-12'); // 1 December 2026 is a Tuesday
  assert.deepEqual(dec[0].slice(0, 3), [null, '2026-12-01', '2026-12-02']);
  assert.equal(dec.flat().filter(Boolean).length, 31);
  assert.equal(monthRows('2028-02').flat().filter(Boolean).length, 29);
});
