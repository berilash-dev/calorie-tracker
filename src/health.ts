/** Why activity can't be read: not in this app, Health Connect is missing, this phone can't, or permission wasn't given. */
export type Access = 'ok' | 'app' | 'install' | 'phone' | 'denied';

// Health Connect is part of Android. health.android.ts has the real version.
export const canReadActivity = false;
export async function connectHealth(): Promise<Access> { return 'phone'; }
export async function disconnectHealth() {}
export async function readActive(_days: string[], _resting: number): Promise<(number | null)[]> { throw new Error('Not on this phone'); }
