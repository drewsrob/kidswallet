import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths, firstDayOfWeek, monthWeeks } from './calendar.ts';

test('addMonths clamps the day to the end of the target month', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2028-03-31', -1), '2028-02-29');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
});

test('monthWeeks aligns the first day to the configured week start', () => {
  // 1. November 2026 ist ein Sonntag
  const mondayFirst = monthWeeks(2026, 10, 1);
  assert.deepEqual(mondayFirst[0], [null, null, null, null, null, null, 1]);
  assert.equal(mondayFirst.at(-1)!.filter(Boolean).at(-1), 30);
  assert.deepEqual(monthWeeks(2026, 10, 0)[0], [1, 2, 3, 4, 5, 6, 7]);
});

test('firstDayOfWeek follows the locale', () => {
  assert.equal(firstDayOfWeek('de-DE'), 1);
  assert.equal(firstDayOfWeek('en-US'), 0);
});
