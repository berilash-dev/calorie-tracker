import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { calculatePlan, measuredCalories, restingCalories, type Profile } from './calories';
import { dayKey, type Day, type Entry, type Food } from './food';
import { connectHealth, disconnectHealth, readActive, type Access } from './health';
import { addDays } from './history';
import { drawWidget } from './homeWidget';
import { loadDay, loadHealthOn, loadMyFoods, loadProfile, saveDay, saveHealthOn, saveMoved, saveMyFoods, saveProfile } from './storage';

/** Activity from the phone: not connected, working, connected with nothing recorded lately, or not readable. */
export type Health = 'off' | 'on' | 'empty' | 'failed';
type Data = {
  date: string; day: Day; profile: Profile | null; myFoods: Food[];
  health: Health;
  /** Calories burned by moving today, or null when the profile's estimate is used instead. */
  active: number | null;
  /** Goes up when finished days were corrected, so pages showing them read them again. */
  revised: number;
};
type Store = Data & {
  setProfile: (p: Profile) => Promise<void>;
  putEntry: (e: Entry) => Promise<void>;
  addEntries: (e: Entry[]) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  addFood: (f: Food) => Promise<void>;
  connectActivity: () => Promise<Access>;
  disconnectActivity: () => Promise<void>;
};
type Status = 'loading' | 'failed' | 'ready';

const Context = createContext<{ status: Status; retry: () => void; store: Store | null } | null>(null);

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const DAYS_BACK = 7; // watches and phones can send their records days late

/** Today's food with the calorie numbers that belong to it. */
const withPlan = (day: Day, profile: Profile | null, active: number | null): Day =>
  (profile ? { ...day, maintenance: calculatePlan(profile, active).maintenance, rest: restingCalories(profile) } : day);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const latest = useRef<Data | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const put = useCallback((d: Data) => { latest.current = d; setData(d); }, []);

  // Changes run one at a time, so two quick taps can't overwrite each other.
  const inTurn = useCallback(<T,>(job: () => Promise<T>): Promise<T> => {
    const run = queue.current.then(job);
    queue.current = run.catch(() => undefined);
    return run;
  }, []);

  /** Reads today's activity, and corrects finished days whose records came in late. */
  const refreshActivity = useCallback(async () => {
    const before = latest.current;
    if (!before?.profile || before.health === 'off') return;
    const today = dayKey(new Date());
    const days = Array.from({ length: DAYS_BACK + 1 }, (_, i) => addDays(today, -i));
    let found: (number | null)[] | null = null;
    try { found = await readActive(days, restingCalories(before.profile)); } catch { /* shown as "failed" on the profile page */ }
    await inTurn(async () => {
      const now = latest.current!;
      if (now.health === 'off' || now.date !== today) return;
      const some = !!found?.some((n) => n);
      // Nothing yet today counts as no movement, but nothing all week means no app is recording.
      const active = found && some ? found[0] ?? 0 : null;
      await saveMoved({ date: today, active });
      let { day, revised } = now;
      if (day.entries.length) {
        const next = withPlan(day, now.profile, active);
        if (next.maintenance !== day.maintenance) { day = next; await saveDay(today, day); }
      }
      for (let i = 1; found && i < days.length; i++) {
        const burned = found[i];
        if (!burned) continue;
        const old = await loadDay(days[i]);
        if (!old.entries.length || old.rest === undefined) continue; // logged before activity was used
        const maintenance = Math.round(measuredCalories(old.rest, burned) / 10) * 10;
        if (maintenance !== old.maintenance) { await saveDay(days[i], { ...old, maintenance }); revised++; }
      }
      put({ ...now, day, revised, active, health: !found ? 'failed' : some ? 'on' : 'empty' });
    });
  }, [inTurn, put]);

  const load = useCallback(() => inTurn(async () => {
    try {
      const date = dayKey(new Date());
      const [profile, myFoods, day, on] = await Promise.all([loadProfile(), loadMyFoods(), loadDay(date), loadHealthOn()]);
      put({ date, profile, myFoods, day, health: on ? 'on' : 'off', active: null, revised: 0 });
      setStatus('ready');
    } catch {
      // Stop here: carrying on with empty data could overwrite saved meals.
      setStatus('failed');
    }
  }).then(refreshActivity).catch(() => undefined), [inTurn, put, refreshActivity]);

  useEffect(() => { void load(); }, [load]);

  // The home screen widget shows the calories left, so it is drawn again when they change. They are already saved by then.
  const { day, profile, active } = data ?? {};
  useEffect(() => { if (day) drawWidget().catch(() => undefined); }, [day, profile, active]);

  // Start a fresh day at midnight, or when the app is opened on a new day.
  useEffect(() => {
    const check = () => { if (latest.current && latest.current.date !== dayKey(new Date())) void load(); };
    const active = () => { if (AppState.currentState === 'active') refreshActivity().catch(() => undefined); };
    const timer = setInterval(check, 30_000), slow = setInterval(active, 5 * 60_000);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') { check(); active(); } });
    return () => { clearInterval(timer); clearInterval(slow); sub.remove(); };
  }, [load, refreshActivity]);

  const store = useMemo<Store | null>(() => {
    if (!data) return null;
    const changeEntries = (change: (e: Entry[]) => Entry[]) => inTurn(async () => {
      const now = latest.current!;
      const day = withPlan({ ...now.day, entries: change(now.day.entries) }, now.profile, now.active);
      await saveDay(now.date, day);
      put({ ...latest.current!, day });
    });
    return {
      ...data,
      setProfile: (profile) => inTurn(async () => {
        await saveProfile(profile);
        const now = latest.current!;
        let day = now.day;
        if (day.entries.length) {
          day = withPlan(day, profile, now.active);
          await saveDay(now.date, day);
        }
        put({ ...now, profile, day });
      }),
      putEntry: (e) => changeEntries((all) => (all.some((x) => x.id === e.id) ? all.map((x) => (x.id === e.id ? e : x)) : [...all, e])),
      addEntries: (added) => changeEntries((all) => [...all, ...added]),
      removeEntry: (id) => changeEntries((all) => all.filter((x) => x.id !== id)),
      addFood: (f) => inTurn(async () => {
        const myFoods = [f, ...latest.current!.myFoods];
        await saveMyFoods(myFoods);
        put({ ...latest.current!, myFoods });
      }),
      connectActivity: async () => {
        const access = await connectHealth();
        if (access !== 'ok') return access;
        await inTurn(async () => { await saveHealthOn(true); put({ ...latest.current!, health: 'on' }); });
        await refreshActivity();
        return access;
      },
      disconnectActivity: async () => {
        await inTurn(async () => {
          await saveHealthOn(false);
          await saveMoved(null);
          const now = latest.current!;
          const day = now.day.entries.length ? withPlan(now.day, now.profile, null) : now.day;
          if (day !== now.day) await saveDay(now.date, day);
          put({ ...now, day, health: 'off', active: null });
        });
        await disconnectHealth().catch(() => undefined); // already off in the app, even if the phone keeps the permission
      },
    };
  }, [data, inTurn, put, refreshActivity]);

  const retry = useCallback(() => { setStatus('loading'); void load(); }, [load]);
  return <Context.Provider value={{ status, retry, store }}>{children}</Context.Provider>;
}

export function useStoreStatus() {
  const c = useContext(Context);
  if (!c) throw new Error('StoreProvider is missing');
  return c;
}

/** Use inside pages, which only show once saved data has loaded. */
export function useStore() {
  const { store } = useStoreStatus();
  if (!store) throw new Error('Store is not ready');
  return store;
}
