import { useEffect, useState } from 'react';
import type { Day } from './food';
import { dayResult, weekDays } from './history';
import { firstDay, loadDay } from './storage';
import { useStore } from './store';

type Loaded = { start: string; days: Day[]; first: string | null };

/** The week that starts on `start`, and the first day ever logged. `days` is null until it has loaded. */
export function useWeek(start: string) {
  const { date: today, day, revised } = useStore();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failedWeek, setFailedWeek] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true; // ignores a slow answer for a week the person has already left
    Promise.all([firstDay(), Promise.all(weekDays(start).map(loadDay))])
      .then(([first, days]) => { if (current) { setLoaded({ start, days, first }); setFailedWeek(null); } })
      .catch(() => { if (current) setFailedWeek(start); });
    return () => { current = false; };
  }, [start, today, attempt, revised]);
  const failed = failedWeek === start;
  const ready = loaded?.start === start && !failed ? loaded : null;
  return {
    days: ready ? weekDays(start).map((d, i) => dayResult(d, d === today ? day : ready.days[i], today)) : null,
    first: loaded?.first ?? null,
    failed,
    retry: () => { setFailedWeek(null); setAttempt((n) => n + 1); },
  };
}
