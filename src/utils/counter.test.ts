/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  countWeekends, getCounterBreakdown, getCounterDetails, getCounterStats, getEventWindow, getNextReminder, getNextReminders, getReminderOptions,
  getYearProgress, groupCounters, hasNextCustomReminder, isValidDate, isValidTime, parseNumber, planReminders,
} from './counter.ts';
import { resolveLanguage, STRINGS, ukPlural } from '../i18n/strings.ts';
import {
  applyReminderHour, toCounter, type CountdownCounter, type CounterItem, type GoalCounter, type SinceCounter,
} from '../models/counter.ts';
import { DEFAULT_SETTINGS, sanitizeSettings } from '../models/settings.ts';

const { en, uk, fr } = STRINGS;
const common = { id: '1', title: 't', emoji: '⭐', color: 'peach' };
const base: CountdownCounter = { ...common, type: 'days_left', targetDate: '2026-01-01', repeat: 'none', startDate: '2025-01-01' };
const since: SinceCounter = { ...common, type: 'days_passed', startDate: '2025-01-01' };
const goal: GoalCounter = { ...common, type: 'goal_progress', initialValue: 88, currentValue: 88, targetValue: 80 };
const DAYS: [string, string, string] = ['день', 'дні', 'днів'];

test('ukPlural uses Ukrainian forms', () => {
  assert.equal(ukPlural(1, DAYS), 'день');
  assert.equal(ukPlural(21, DAYS), 'день');
  assert.equal(ukPlural(2, DAYS), 'дні');
  assert.equal(ukPlural(24, DAYS), 'дні');
  assert.equal(ukPlural(5, DAYS), 'днів');
  assert.equal(ukPlural(11, DAYS), 'днів');
  assert.equal(ukPlural(12, DAYS), 'днів');
  assert.equal(ukPlural(0, DAYS), 'днів');
});

test('plural forms in English and French', () => {
  assert.equal(en.daysLeft(1), 'day left');
  assert.equal(en.daysLeft(0), 'days left');
  assert.equal(fr.daysLeft(0), 'jour restant');
  assert.equal(fr.daysLeft(1), 'jour restant');
  assert.equal(fr.daysLeft(2), 'jours restants');
  assert.equal(fr.formatPercent(80.66, 1), '80,7\u00A0%');
  assert.equal(uk.formatPercent(80.66, 1), '80,7%');
});

test('days_left counts down and shows progress', () => {
  const item = { ...base, startDate: '2025-01-01', targetDate: '2025-01-11' };
  const s = getCounterStats(item, uk, '2025-01-06');
  assert.equal(s.value, '5');
  assert.equal(s.label, 'днів залишилося');
  assert.equal(s.progress, 0.5);
  assert.equal(getCounterStats(item, en, '2025-01-06').label, 'days left');
});

test('days_left on the target day and after it', () => {
  assert.equal(getCounterStats({ ...base, targetDate: '2025-01-01' }, en, '2025-01-01').label, 'today');
  const past = getCounterStats({ ...base, targetDate: '2025-01-01' }, uk, '2025-01-03');
  assert.equal(past.value, '2');
  assert.equal(past.label, 'дні тому');
});

test('days_passed counts up from start date', () => {
  const s = getCounterStats(since, uk, '2025-01-02');
  assert.equal(s.value, '1');
  assert.equal(s.label, 'день минув');
});

test('goal_progress works for a decreasing goal (weight 88 -> 80)', () => {
  const item: CounterItem = { ...goal, currentValue: 84 };
  assert.equal(getCounterStats(item, en).value, '50%');
  assert.equal(getCounterDetails(item, en), '88 → 80 · now 84');
});

test('goal_progress clamps at 100% for an increasing goal', () => {
  const item: CounterItem = { ...goal, initialValue: 0, currentValue: 150, targetValue: 100 };
  const s = getCounterStats(item, fr);
  assert.equal(s.value, '100\u00A0%');
  assert.equal(s.label, 'objectif atteint');
});

test('goal_progress with missing values shows 0% and no details', () => {
  const item = toCounter({ ...common, type: 'goal_progress', initialValue: 88 }, '2026-01-01')!;
  assert.equal(getCounterStats(item, en).value, '0%');
  assert.equal(getCounterDetails(item, en), '');
});

test('dates use the language format', () => {
  const item: CounterItem = { ...base, targetDate: '2026-03-12' };
  assert.equal(getCounterDetails(item, en), 'until March 12, 2026');
  assert.equal(getCounterDetails(item, uk), 'до 12 березня 2026');
  assert.equal(getCounterDetails(item, fr), 'jusqu’au 12 mars 2026');
  assert.equal(en.formatLongDay('2026-11-18'), 'Wednesday, November 18, 2026');
  assert.equal(uk.formatLongDay('2026-11-18'), 'середа, 18 листопада 2026');
  assert.equal(fr.formatLongDay('2026-11-18'), 'mercredi 18 novembre 2026');
});

test('weekendsLeft is only the label, like daysLeft', () => {
  assert.equal(en.weekendsLeft(1), 'weekend left');
  assert.equal(en.weekendsLeft(6), 'weekends left');
  assert.equal(uk.weekendsLeft(6), 'вікендів попереду');
  assert.equal(fr.weekendsLeft(6), 'week-ends restants');
});

test('resolveLanguage', () => {
  assert.equal(resolveLanguage('fr', 'uk'), 'fr');
  assert.equal(resolveLanguage('system', 'uk'), 'uk');
  assert.equal(resolveLanguage('system', 'de'), 'en');
  assert.equal(resolveLanguage('system', null), 'en');
});

test('isValidDate and parseNumber', () => {
  assert.equal(isValidDate('2025-02-28'), true);
  assert.equal(isValidDate('2025-02-30'), false);
  assert.equal(parseNumber('84,5'), 84.5);
  assert.equal(parseNumber(' '), undefined);
  assert.equal(parseNumber('abc'), undefined);
});

test('yearly repeat moves to the next date and starts the period at the previous one', () => {
  const birthday: CountdownCounter = { ...base, targetDate: '2020-03-10', repeat: 'yearly' };
  assert.deepEqual(getEventWindow(birthday, '2026-03-11'), { start: '2026-03-10', target: '2027-03-10' });
  assert.deepEqual(getEventWindow(birthday, '2026-03-10'), { start: '2025-03-10', target: '2026-03-10' });
  assert.equal(getCounterStats(birthday, en, '2026-03-10').label, 'today');
  assert.equal(getCounterDetails(birthday, en, '2026-03-11'), 'until March 10, 2027 · Every year');
});

test('monthly repeat keeps the end of the month', () => {
  const rent: CountdownCounter = { ...base, targetDate: '2026-01-31', repeat: 'monthly' };
  assert.equal(getEventWindow(rent, '2026-02-15').target, '2026-02-28');
  assert.equal(getEventWindow(rent, '2026-03-01').target, '2026-03-31');
});

test('a one-time event in the past does not move', () => {
  assert.equal(getEventWindow({ ...base, targetDate: '2020-01-01' }, '2026-01-01').target, '2020-01-01');
});

test('countWeekends counts Saturdays after the start date', () => {
  assert.equal(countWeekends('2026-11-16', '2026-11-21'), 1); // Monday -> Saturday
  assert.equal(countWeekends('2026-11-21', '2026-11-27'), 0); // Saturday -> Friday
  assert.equal(countWeekends('2026-11-16', '2026-12-31'), 6);
});

test('getYearProgress', () => {
  const y = getYearProgress('2026-10-22');
  assert.equal(y.day, 295);
  assert.equal(y.total, 365);
  assert.equal(y.daysLeft, 70);
  assert.equal((y.progress * 100).toFixed(1), '80.5');
  assert.equal(getYearProgress('2024-12-31').total, 366);
  assert.equal(getYearProgress('2026-01-01').progress, 0);
});

test('getCounterBreakdown for a countdown', () => {
  const trip: CounterItem = { ...base, startDate: '2026-08-30', targetDate: '2026-12-18' };
  assert.deepEqual(getCounterBreakdown(trip, en, '2026-10-22'), [
    '8 weeks 1 day · 8 weekends left',
    '53 of 110 days',
  ]);
});

test('groupCounters sorts upcoming events by date', () => {
  const items: CounterItem[] = [
    { ...base, id: 'far', targetDate: '2026-12-01' },
    { ...goal, id: 'goal' },
    { ...base, id: 'near', targetDate: '2026-11-20' },
    { ...base, id: 'old', targetDate: '2026-01-01' },
    { ...since, id: 'habit' },
  ];
  const groups = groupCounters(items, '2026-11-17');
  assert.deepEqual(
    groups.map((g) => [g.key, g.data.map((i) => i.id)]),
    [['upcoming', ['near', 'far']], ['since', ['habit']], ['goals', ['goal']], ['past', ['old']]],
  );
});

test('groupCounters puts pinned counters first, in their saved order, and only there', () => {
  const now = '2026-03-01';
  const soon: CounterItem = { ...base, id: 'soon', targetDate: '2026-03-05' };
  const later: CounterItem = { ...base, id: 'later', targetDate: '2026-06-01', pinned: true };
  const habit: CounterItem = { ...since, id: 'habit' };
  const weight: CounterItem = { ...goal, id: 'weight', pinned: true };
  assert.deepEqual(
    groupCounters([soon, weight, later, habit], now).map((s) => [s.key, s.data.map((i) => i.id)]),
    [['pinned', ['weight', 'later']], ['upcoming', ['soon']], ['since', ['habit']]],
  );
});

test('toCounter keeps valid counters and drops data that is not a counter', () => {
  const now = '2026-11-17';
  assert.deepEqual(toCounter(base, now), base);
  assert.deepEqual(toCounter(since, now), since);
  assert.deepEqual(toCounter(goal, now), goal);
  assert.equal(toCounter({ ...base, type: 'unknown' }, now), undefined);
  assert.equal(toCounter({ ...base, id: 1 }, now), undefined);
  assert.equal(toCounter({ ...base, title: undefined }, now), undefined);
  assert.equal(toCounter(null, now), undefined);
  assert.equal(toCounter('text', now), undefined);
});

test('toCounter repairs missing fields with the old defaults', () => {
  const now = '2026-11-17';
  // Counters of version 1.0 had no repeat and could have no start date.
  assert.deepEqual(toCounter({ ...common, type: 'days_left', targetDate: '2026-12-01' }, now), {
    ...common, type: 'days_left', targetDate: '2026-12-01', repeat: 'none', startDate: now,
  });
  assert.equal((toCounter({ ...since, startDate: 5 }, now) as SinceCounter).startDate, now);
  // Without a current value, the goal starts at the start value.
  assert.equal((toCounter({ ...goal, currentValue: undefined }, now) as GoalCounter).currentValue, 88);
  assert.equal(toCounter({ ...base, emoji: undefined, reminder: 'soon' }, now)?.emoji, '✈️');
  assert.equal(toCounter({ ...base, reminder: 'soon' }, now)?.reminder, undefined);
  assert.equal(toCounter({ ...base, reminderRepeat: 'weekly' }, now)?.reminderRepeat, 'weekly');
  assert.equal(toCounter({ ...base, reminderRepeat: 'hourly' }, now)?.reminderRepeat, undefined);
  assert.equal(toCounter({ ...base, pinned: true }, now)?.pinned, true);
  assert.equal(toCounter({ ...base, pinned: 'yes' }, now)?.pinned, undefined);
});

test('applyReminderHour copies the old reminder hour only to counters without their own time', () => {
  const items: CounterItem[] = [
    { ...base, id: 'a', reminder: 'on_day' },
    { ...since, id: 'b', reminder: 'custom', reminderTime: '18:30' },
    { ...goal, id: 'c' },
  ];
  assert.deepEqual(
    applyReminderHour(items, 7).map((c) => c.reminderTime),
    ['07:00', '18:30', undefined],
  );
  assert.equal(applyReminderHour(items, 20)[0].reminderTime, '20:00');
});

test('sanitizeSettings keeps valid values and replaces damaged ones', () => {
  assert.deepEqual(
    // Old fields, like the reminder hour of version 1.2.0, are dropped.
    sanitizeSettings({ mode: 'dark', accent: 'teal', language: 'fr', look: 'spider', reminderHour: 20 }),
    { mode: 'dark', accent: 'teal', language: 'fr', look: 'spider' },
  );
  assert.deepEqual(sanitizeSettings({ mode: 'neon', accent: 'toString', language: 'de', look: 'venom' }), DEFAULT_SETTINGS);
  assert.deepEqual(sanitizeSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(sanitizeSettings('oops'), DEFAULT_SETTINGS);
});

test('getNextReminder sends the reminder before the event at the chosen time', () => {
  const now = new Date(2026, 10, 17, 12); // 17 November 2026, 12:00
  const event = { ...base, targetDate: '2026-11-30' };
  assert.equal(getNextReminder(event, en, now), undefined);
  assert.equal(getNextReminder({ ...event, reminder: 'none' }, en, now), undefined);
  assert.deepEqual(getNextReminder({ ...event, reminder: 'week_before' }, en, now), {
    date: new Date(2026, 10, 23, 9), // the default time is 09:00
    body: 'In 7 days',
  });
  assert.deepEqual(getNextReminder({ ...event, reminder: 'on_day', reminderTime: '20:45' }, en, now), {
    date: new Date(2026, 10, 30, 20, 45),
    body: 'Today is the day! 🎉',
  });
});

test('getNextReminder skips a passed reminder, or moves it to the next date of a repeating event', () => {
  const now = new Date(2026, 10, 17, 12);
  const soon = { ...base, targetDate: '2026-11-20', reminder: 'week_before' as const };
  assert.equal(getNextReminder(soon, en, now), undefined);
  assert.deepEqual(getNextReminder({ ...soon, repeat: 'monthly' }, en, now)?.date, new Date(2026, 11, 13, 9));
  // Today at 9:00 has passed, so the yearly reminder moves to next year.
  const birthday = { ...base, targetDate: '2000-11-17', repeat: 'yearly' as const, reminder: 'on_day' as const };
  assert.deepEqual(getNextReminder(birthday, en, now)?.date, new Date(2027, 10, 17, 9));
  assert.deepEqual(getNextReminder({ ...birthday, reminderTime: '20:00' }, en, now)?.date, new Date(2026, 10, 17, 20));
  assert.equal(getNextReminder({ ...birthday, repeat: 'none' }, en, now), undefined);
});

test('getNextReminders schedules some dates ahead only for a repeating countdown', () => {
  const now = new Date(2026, 10, 17, 12);
  const monthly = { ...base, targetDate: '2026-01-31', repeat: 'monthly' as const, reminder: 'on_day' as const };
  assert.deepEqual(
    getNextReminders(monthly, en, 3, now).map((r) => r.date),
    // The end of the month stays on the last day.
    [new Date(2026, 10, 30, 9), new Date(2026, 11, 31, 9), new Date(2027, 0, 31, 9)],
  );
  assert.equal(getNextReminders({ ...monthly, repeat: 'none', targetDate: '2026-11-30' }, en, 3, now).length, 1);
  assert.deepEqual(getNextReminders({ ...monthly, reminder: 'none' }, en, 3, now), []);
});

test('a custom reminder works for all counter types, once', () => {
  const now = new Date(2026, 10, 17, 12);
  const custom = { reminder: 'custom' as const, reminderDate: '2026-11-20', reminderTime: '18:30' };
  const date = new Date(2026, 10, 20, 18, 30);
  assert.deepEqual(getNextReminder({ ...base, ...custom, targetDate: '2026-11-27' }, en, now), { date, body: 'In 7 days' });
  assert.deepEqual(getNextReminder({ ...since, ...custom, startDate: '2026-11-10' }, en, now), {
    date,
    body: '10 days passed',
  });
  const goalReminder = { ...goal, ...custom };
  assert.deepEqual(getNextReminder(goalReminder, en, now), { date, body: 'Time to update your progress.' });
  // A passed date does not send a reminder.
  assert.equal(getNextReminder({ ...goalReminder, reminderDate: '2026-11-17', reminderTime: '11:59' }, en, now), undefined);
  // A repeating countdown ignores a custom date.
  assert.equal(getNextReminder({ ...base, ...custom, targetDate: '2026-11-27', repeat: 'yearly' }, en, now), undefined);
});

test('a repeating custom reminder comes again after its first date', () => {
  const now = new Date(2026, 10, 17, 12); // Tuesday
  const weekly = {
    ...since, startDate: '2026-11-01', reminder: 'custom' as const, reminderDate: '2026-11-03', reminderTime: '09:00',
    reminderRepeat: 'weekly' as const,
  };
  // The first date has passed, but the reminder comes each Tuesday. Today at 9:00 has passed, so next week.
  assert.deepEqual(getNextReminder(weekly, en, now), { date: new Date(2026, 10, 24, 9), body: '23 days passed' });
  assert.deepEqual(getNextReminder({ ...weekly, reminderTime: '18:00' }, en, now)?.date, new Date(2026, 10, 17, 18));
  // Daily: tomorrow, because today at 9:00 has passed.
  assert.deepEqual(getNextReminder({ ...weekly, reminderRepeat: 'daily' }, en, now)?.date, new Date(2026, 10, 18, 9));
  // A first date in the future comes first.
  assert.deepEqual(getNextReminder({ ...weekly, reminderDate: '2026-12-01' }, en, now)?.date, new Date(2026, 11, 1, 9));
  // Monthly from the 31st stays on the last day of short months.
  const monthly = { ...goal, reminder: 'custom' as const, reminderDate: '2026-01-31', reminderRepeat: 'monthly' as const };
  assert.deepEqual(
    getNextReminders(monthly, en, 3, now).map((r) => r.date),
    [new Date(2026, 10, 30, 9), new Date(2026, 11, 31, 9), new Date(2027, 0, 31, 9)],
  );
  // Each reminder has the text of its own day.
  assert.deepEqual(
    getNextReminders(weekly, en, 2, now).map((r) => r.body),
    ['23 days passed', '30 days passed'],
  );
});

test('hasNextCustomReminder', () => {
  const now = new Date(2026, 10, 17, 12);
  const passed = { reminderDate: '2026-11-17', reminderTime: '11:59' };
  assert.equal(hasNextCustomReminder(passed, now), false);
  assert.equal(hasNextCustomReminder({ ...passed, reminderRepeat: 'daily' }, now), true);
  assert.equal(hasNextCustomReminder({ ...passed, reminderTime: '12:01' }, now), true);
  assert.equal(hasNextCustomReminder({ reminderRepeat: 'daily' }, now), false);
});

test('planReminders limits reminders for each counter and in total, nearest first', () => {
  const now = new Date(2026, 10, 17, 12);
  const custom = { reminder: 'custom' as const, reminderTime: '09:00' };
  const daily: CounterItem = { ...since, ...custom, id: 'daily', reminderDate: '2026-11-18', reminderRepeat: 'daily' };
  const once: CounterItem = { ...goal, ...custom, id: 'once', reminderDate: '2026-11-20', reminderTime: '08:00' };
  const plan = planReminders([daily, once], en, 30, 400, now);
  assert.equal(plan.length, 31);
  assert.deepEqual(plan.slice(0, 4).map((p) => `${p.item.id}:${p.index}`), ['daily:0', 'daily:1', 'once:0', 'daily:2']);
  // With a small total, the nearest dates win.
  assert.deepEqual(planReminders([daily, once], en, 30, 3, now).map((p) => `${p.item.id}:${p.index}`), [
    'daily:0',
    'daily:1',
    'once:0',
  ]);
});

test('getReminderOptions', () => {
  assert.deepEqual(getReminderOptions('days_left'), ['none', 'on_day', 'day_before', 'week_before', 'custom']);
  assert.deepEqual(getReminderOptions('days_left', 'monthly'), ['none', 'on_day', 'day_before', 'week_before']);
  assert.deepEqual(getReminderOptions('days_passed'), ['none', 'custom']);
  assert.deepEqual(getReminderOptions('goal_progress'), ['none', 'custom']);
});

test('reminder text and time format', () => {
  assert.equal(en.reminderBody(1), 'In 1 day');
  assert.equal(uk.reminderBody(7), 'Через 7 днів');
  assert.equal(fr.reminderBody(1), 'Dans 1 jour');
  assert.equal(en.formatTime('20:05'), '8:05 PM');
  assert.equal(en.formatTime('12:00'), '12:00 PM');
  assert.equal(en.formatTime('00:30'), '12:30 AM');
  assert.equal(uk.formatTime('08:00'), '08:00');
  assert.ok(isValidTime('23:59'));
  assert.ok(!isValidTime('24:00'));
  assert.ok(!isValidTime('9:00'));
});
