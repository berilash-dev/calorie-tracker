// Weekly maths, kept apart from the screens so it can be tested alone.
import { dayKey, total, type Day } from './food.ts';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toDate(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export const isDayKey = (key: string) => /^\d{4}-\d{2}-\d{2}$/.test(key) && dayKey(toDate(key)) === key;

export function addDays(key: string, n: number) {
  const d = toDate(key);
  d.setDate(d.getDate() + n); // counts calendar days, so clock changes don't matter
  return dayKey(d);
}
/** The Monday of that day's week. */
export const weekStart = (key: string) => addDays(key, -((toDate(key).getDay() + 6) % 7));
export const weekDays = (start: string) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

export const weekday = (key: string) => DAYS[toDate(key).getDay()];
export function shortDate(key: string) {
  const d = toDate(key);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
export function weekLabel(start: string, today: string) {
  if (start === weekStart(today)) return 'This week';
  if (start === addDays(weekStart(today), -7)) return 'Last week';
  const end = addDays(start, 6);
  const year = end.slice(0, 4) === today.slice(0, 4) ? '' : ` ${end.slice(0, 4)}`;
  return `${shortDate(start)} to ${shortDate(end)}${year}`;
}

export type DayResult = {
  date: string;
  state: 'logged' | 'today' | 'empty' | 'future';
  eaten: number;
  maintenance: number | null;
  /** Calories under maintenance. Negative means over. Only finished days with food have one. */
  under: number | null;
};

export function dayResult(date: string, day: Day, today: string): DayResult {
  const eaten = Math.round(total(day.entries).kcal);
  const maintenance = day.maintenance === null ? null : Math.round(day.maintenance);
  const state = date > today ? 'future' : date === today ? 'today' : day.entries.length ? 'logged' : 'empty';
  return { date, state, eaten, maintenance, under: state === 'logged' && maintenance !== null ? maintenance - eaten : null };
}

/** Adds up finished days with food. Empty days would look like fasting, and today isn't over, so both are left out. */
export function weekResult(days: DayResult[]) {
  const counted = days.filter((d) => d.under !== null);
  const under = counted.reduce((n, d) => n + d.under!, 0);
  const eaten = counted.reduce((n, d) => n + d.eaten, 0);
  return { days: counted.length, under, average: counted.length ? Math.round(eaten / counted.length) : null };
}
