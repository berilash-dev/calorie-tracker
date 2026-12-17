import { aggregateRecord, getGrantedPermissions, getSdkStatus, initialize, readRecords, requestPermission, revokeAllPermissions, SdkAvailabilityStatus, type Permission } from 'react-native-health-connect';
import { activeFromTotals, type Burn } from './activity';
import type { Access } from './health';
import { addDays } from './history';

// Only reading, and only these two. Nothing is written back, and none of it leaves the phone.
const WANTED: Permission[] = [
  { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
  { accessType: 'read', recordType: 'TotalCaloriesBurned' },
];
const may = (granted: { recordType: string }[], type: string) => granted.some((p) => p.recordType === type);

export const canReadActivity = true;
export async function connectHealth(): Promise<Access> {
  let status: number;
  try { status = await getSdkStatus(); } catch { return 'app'; } // Expo Go doesn't contain this part
  if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return 'install';
  if (status !== SdkAvailabilityStatus.SDK_AVAILABLE) return 'phone';
  if (!(await initialize())) return 'phone';
  const granted = await requestPermission(WANTED);
  return WANTED.some((w) => may(granted as Permission[], w.recordType)) ? 'ok' : 'denied';
}

export async function disconnectHealth() { await revokeAllPermissions(); }

/** Calories burned by moving on each day, or null where nothing was recorded. */
export async function readActive(days: string[], resting: number): Promise<(number | null)[]> {
  await initialize();
  const granted = (await getGrantedPermissions()) as Permission[];
  if (!WANTED.some((w) => may(granted, w.recordType))) throw new Error('No permission');
  return Promise.all(days.map(async (day) => {
    const timeRangeFilter = { operator: 'between' as const, startTime: midnight(day), endTime: midnight(addDays(day, 1)) };
    if (may(granted, 'ActiveCaloriesBurned')) {
      const sum = await aggregateRecord({ recordType: 'ActiveCaloriesBurned', timeRangeFilter });
      const kcal = sum.ACTIVE_CALORIES_TOTAL?.inKilocalories ?? 0;
      if (kcal > 0) return kcal;
    }
    if (!may(granted, 'TotalCaloriesBurned')) return null;
    const records: Burn[] = [];
    let pageToken: string | undefined;
    do {
      const page = await readRecords('TotalCaloriesBurned', { timeRangeFilter, pageToken });
      for (const r of page.records) {
        records.push({ from: r.metadata?.dataOrigin ?? '', kcal: r.energy.inKilocalories, minutes: (Date.parse(r.endTime) - Date.parse(r.startTime)) / 60_000 });
      }
      pageToken = page.pageToken || undefined;
    } while (pageToken);
    return activeFromTotals(records, resting);
  }));
}

function midnight(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toISOString();
}
