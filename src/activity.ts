// Turns a phone's activity records into calories, with no phone code, so it can be tested alone.
import { calculatePlan, type Profile } from './calories.ts';
import { total, type Day } from './food.ts';

export type Burn = { from: string; kcal: number; minutes: number };

/**
 * Some apps only share total calories, which include those burned at rest. This takes the resting part back out.
 * When several apps recorded the same day, the fullest one is used, so nothing is counted twice.
 */
export function activeFromTotals(records: Burn[], resting: number): number | null {
  if (!records.length) return null;
  const apps: Record<string, number> = {};
  for (const r of records) apps[r.from] = (apps[r.from] ?? 0) + Math.max(0, r.kcal - (resting / 1440) * r.minutes);
  return Math.max(...Object.values(apps));
}

/** Calories burned by moving on a day, or null when the profile's estimate is used instead. */
export type Moved = { date: string; active: number | null };
export type CaloriesToday = { eaten: number; target: number; left: number };

/** Today's calories from what is saved, for the widget. On a new day nothing has been burned yet. */
export function caloriesToday(profile: Profile, day: Day, moved: Moved | null, date: string): CaloriesToday {
  const active = moved === null || moved.active === null ? null : moved.date === date ? moved.active : 0;
  const { target } = calculatePlan(profile, active);
  const eaten = Math.round(total(day.entries).kcal);
  return { eaten, target, left: target - eaten };
}
