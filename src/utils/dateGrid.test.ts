/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS } from '../i18n/strings.ts';
import { monthGrid, weekdayOrder } from './dateGrid.ts';

test('monthGrid starts the week on Monday or Sunday', () => {
  // 1 November 2026 is a Sunday.
  const monday = monthGrid('2026-11-17', 1);
  assert.deepEqual(monday[0], [null, null, null, null, null, null, '2026-11-01']);
  assert.equal(monday.at(-1)?.[0], '2026-11-30');
  const sunday = monthGrid('2026-11-17', 0);
  assert.deepEqual(sunday[0].slice(0, 2), ['2026-11-01', '2026-11-02']);
  assert.deepEqual(sunday[5], [null, null, null, null, null, null, null]);
});

test('monthGrid always has 6 rows, and knows leap years', () => {
  // 1 February 2027 is a Monday, and February 2027 has exactly 4 weeks.
  assert.equal(monthGrid('2027-02-10', 1).length, 6);
  const leap = monthGrid('2028-02-01', 1).flat();
  assert.ok(leap.includes('2028-02-29'));
  assert.equal(leap.length, 42);
  assert.equal(leap.filter((d) => d !== null).length, 29);
});

test('weekdayOrder', () => {
  assert.deepEqual(weekdayOrder(1), [1, 2, 3, 4, 5, 6, 0]);
  assert.deepEqual(weekdayOrder(0), [0, 1, 2, 3, 4, 5, 6]);
});

test('month and weekday names in each language', () => {
  assert.equal(STRINGS.en.formatMonth('2026-12-05'), 'December 2026');
  assert.equal(STRINGS.uk.formatMonth('2026-12-05'), 'Грудень 2026');
  assert.equal(STRINGS.fr.formatMonth('2026-12-05'), 'Décembre 2026');
  assert.deepEqual(weekdayOrder(STRINGS.uk.weekStart).map(STRINGS.uk.weekday), ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд']);
  assert.equal(STRINGS.en.weekday(0), 'Su');
});
