import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import type { GymLog } from './gym';
import { drawWidget } from './homeWidget';
import { loadGym, saveGym } from './storage';

// Shared by the app and the home screen widget, which can also run while the app is closed.
let log: GymLog | null = null;
const listeners = new Set<() => void>();
let queue: Promise<unknown> = Promise.resolve();

/** Changes run one at a time and start from what is saved, so a tap on the widget and one in the app can't undo each other. */
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job);
  queue = run.catch(() => undefined);
  return run;
}
const put = (next: GymLog) => { log = next; listeners.forEach((l) => l()); };

export const readGym = () => inTurn(async () => { const now = await loadGym(); put(now); return now; });

/** Saves one day's answer. Null clears it. */
export const setGym = (date: string, went: boolean | null) => inTurn(async () => {
  const next = { ...(await loadGym()) };
  if (went === null) delete next[date];
  else next[date] = went;
  await saveGym(next);
  put(next);
  await drawWidget().catch(() => undefined); // the answer is already saved, so a widget problem isn't worth an error
  return next;
});

const listen = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** The gym log, or null until it has loaded. */
export function useGym() {
  useEffect(() => {
    const load = () => { readGym().catch(() => undefined); };
    load();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') load(); });
    return () => sub.remove();
  }, []);
  return useSyncExternalStore(listen, () => log);
}
