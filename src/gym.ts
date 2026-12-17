// Gym log maths, kept apart from the screens so it can be tested alone.
import { addDays, MONTHS } from './history.ts';

/** Days that have been answered: true for the gym, false for no. */
export type GymLog = Record<string, boolean>;

/** Gym days whose date starts with `period`, such as '2026' or '2026-12'. */
export const gymDays = (log: GymLog, period: string) => Object.keys(log).filter((d) => log[d] && d.startsWith(`${period}-`)).length;

/** Moves a month such as '2026-12' by `n` months. */
export function addMonths(month: string, n: number) {
  const [y, m] = month.split('-').map(Number);
  const at = y * 12 + m - 1 + n;
  return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`;
}
export const monthName = (month: string) => `${MONTHS[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;

/** A month as rows of seven days, Monday first. Places outside the month are null. */
export function monthRows(month: string): (string | null)[][] {
  const [y, m] = month.split('-').map(Number);
  const before = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const length = new Date(y, m, 0).getDate();
  const cells = Array.from({ length: Math.ceil((before + length) / 7) * 7 }, (_, i) =>
    i < before || i >= before + length ? null : addDays(`${month}-01`, i - before));
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

