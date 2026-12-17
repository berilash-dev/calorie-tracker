import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { ImagePickerAsset } from 'expo-image-picker';
import { foodsFromScan, type Food, type ScannedFood } from './food';
import { FOODS } from './foods';
import { NATIVE } from './motion';
import { deviceId } from './storage';

// The address of the scan server in the server folder. Set in .env after it is published.
const SERVER = process.env.EXPO_PUBLIC_SCAN_URL;
const LONGEST_SIDE = 1024;

export class ScanError extends Error {}

const MESSAGES: Record<string, string> = {
  your_limit: "You've used all your scans for today. You can still add food by hand.",
  app_limit: "Today's free scans have all been used. You can still add food by hand.",
};

export async function scanMeal(photo: ImagePickerAsset): Promise<Food[]> {
  if (!SERVER) throw new ScanError("The scanner isn't connected yet. You can still add food by hand.");

  // Shrinking also re-saves the photo, which leaves out hidden details such as location.
  // An iPhone's browser can't open its largest photos at full size, so there it is shrunk while opening.
  const work = ImageManipulator.manipulate(photo.uri, NATIVE ? undefined : { maxWidth: LONGEST_SIDE, maxHeight: LONGEST_SIDE });
  if (Math.max(photo.width, photo.height) > LONGEST_SIDE) {
    work.resize(photo.width >= photo.height ? { width: LONGEST_SIDE } : { height: LONGEST_SIDE });
  }
  const small = await (await work.renderAsync()).saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
  const image = small.base64?.replace(/^data:[^,]+,/, '');
  if (!image) throw new ScanError("That photo couldn't be read. Please try another one.");

  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 45_000);
  let status: number;
  let body: { items?: ScannedFood[]; error?: string };
  try {
    const res = await fetch(`${SERVER.replace(/\/+$/, '')}/scan`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image, device: await deviceId() }),
      signal: stop.signal,
    });
    status = res.status;
    body = await res.json();
  } catch {
    throw new ScanError("We couldn't reach the scanner. Check your internet connection and try again.");
  } finally {
    clearTimeout(timer);
  }
  if (status !== 200 || !Array.isArray(body.items)) {
    throw new ScanError(MESSAGES[body.error ?? ''] ?? "The scan didn't work this time. Please try again.");
  }
  if (!body.items.length) throw new ScanError("We couldn't see any food in that photo. Try again with the whole plate in view.");
  return foodsFromScan(body.items, FOODS);
}
