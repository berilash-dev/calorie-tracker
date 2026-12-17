import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Moved } from './activity';
import type { Profile } from './calories';
import type { Day, Food } from './food';
import type { GymLog } from './gym';
import type { Look } from './theme';

async function read<T>(key: string, empty: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : empty;
}
const write = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

export const loadProfile = () => read<Profile | null>('profile.v1', null);
export const saveProfile = (p: Profile) => write('profile.v1', p);
export const loadLook = () => read<Look>('look.v1', 'light');
export const saveLook = (l: Look) => write('look.v1', l);
export const loadGym = () => read<GymLog>('gym.v1', {});
export const saveGym = (g: GymLog) => write('gym.v1', g);
/** Whether activity from Health Connect is used. */
export const loadHealthOn = () => read<boolean>('health.v1', false);
export const saveHealthOn = (on: boolean) => write('health.v1', on);
/** The last activity read from the phone, kept for the widget, which can't always read it itself. */
export const loadMoved = () => read<Moved | null>('moved.v1', null);
export const saveMoved = (m: Moved | null) => write('moved.v1', m);
/** A random id for this install, used only to count daily scans. */
export async function deviceId() {
  let id = await read<string | null>('device.v1', null);
  if (!id) {
    id = Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join('-');
    await write('device.v1', id);
  }
  return id;
}
export const loadMyFoods = () => read<Food[]>('foods.v1', []);
export const saveMyFoods = (f: Food[]) => write('foods.v1', f);
export const loadDay = (date: string) => read<Day>(`day.v1.${date}`, { entries: [], maintenance: null });
export const saveDay = (date: string, day: Day) => write(`day.v1.${date}`, day);
/** The first day with a saved log, or null. */
export async function firstDay(): Promise<string | null> {
  const prefix = 'day.v1.';
  const days = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length));
  return days.sort()[0] ?? null;
}
