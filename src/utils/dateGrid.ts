import dayjs from 'dayjs';
import { DATE_FORMAT } from './counter.ts';

/** The first day of the week: 0 is Sunday, 1 is Monday. */
export type WeekStart = 0 | 1;

// Each month gets 6 rows, the most a month can need, so the calendar keeps its height.
const ROWS = 6;

/**
 * The days of the month of `date` for a calendar grid, as YYYY-MM-DD, in 6 rows of 7.
 * Empty cells before the first day and after the last day are `null`.
 */
export function monthGrid(date: string, weekStart: WeekStart): (string | null)[][] {
  const first = dayjs(date).startOf('month');
  const blanks = (first.day() - weekStart + 7) % 7;
  const cells: (string | null)[] = Array<null>(blanks).fill(null);
  for (let d = 0; d < first.daysInMonth(); d++) cells.push(first.add(d, 'day').format(DATE_FORMAT));
  while (cells.length < ROWS * 7) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

/** The weekday numbers in the order of the grid columns: [1, 2, ..., 0] when the week starts on Monday. */
export function weekdayOrder(weekStart: WeekStart): number[] {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => (i + weekStart) % 7);
}
