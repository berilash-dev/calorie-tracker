// Food maths, kept apart from the screens so it can be tested alone.

export type Nutrition = { kcal: number; protein: number; carbs: number; fat: number };
export type Unit = { label: string; grams: number };
export type Food = { id: string; name: string; per100: Nutrition; units: Unit[]; mine?: boolean; estimated?: boolean };
export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// An entry keeps its own copy of the food, so later changes never alter past days.
export type Entry = { id: string; meal: Meal; food: Food; amount: number; unit: Unit };

// Maintenance is saved with each day, so a later weight change won't rewrite old deficits.
/** `rest` is the calories the body used at rest, kept so late activity can still correct a finished day. */
export type Day = { entries: Entry[]; maintenance: number | null; rest?: number };

export const MEALS: { value: Meal; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const ZERO: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

export function nutritionFor(food: Food, amount: number, unit: Unit): Nutrition {
  const k = (amount * unit.grams) / 100;
  const { kcal, protein, carbs, fat } = food.per100;
  return { kcal: kcal * k, protein: protein * k, carbs: carbs * k, fat: fat * k };
}

/** Reads a typed amount, or says what is wrong with it. */
export function parseAmount(text: string, unit: Unit): { amount: number } | { error: string } {
  const t = text.trim().replace(',', '.');
  const n = /^\d*\.?\d+$|^\d+\.$/.test(t) ? Number(t) : NaN;
  if (!(n > 0)) return { error: unit.label === 'g' ? 'Enter how much you had, such as 150.' : 'Enter how much you had, such as 1 or 0.5.' };
  if (n * unit.grams > 5000) return { error: 'That amount looks too large. Please check it.' };
  return { amount: n };
}

export type ScannedFood = Nutrition & { name: string; piece: Unit | null };

/** Uses our own numbers when we know the food, and the AI's estimate when we don't. */
export function foodsFromScan(items: ScannedFood[], known: Food[]): Food[] {
  return items.map((x) => {
    const match = known.find((f) => f.name.toLowerCase() === x.name.toLowerCase());
    if (match) return match;
    const units: Unit[] = [{ label: 'g', grams: 1 }];
    if (x.piece && x.piece.label !== 'g' && x.piece.grams > 0) units.push(x.piece);
    const { kcal, protein, carbs, fat } = x;
    return { id: `scan-${x.name.toLowerCase()}`, name: x.name, per100: { kcal, protein, carbs, fat }, units, estimated: true };
  });
}

export const entryNutrition = (e: Entry) => nutritionFor(e.food, e.amount, e.unit);

export function total(entries: Entry[]): Nutrition {
  return entries.map(entryNutrition).reduce((a, b) => ({
    kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat,
  }), ZERO);
}

export function searchFoods(foods: Food[], text: string) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return foods.filter((f) => words.every((w) => f.name.toLowerCase().includes(w)));
}

/** The calendar day on this phone, such as 2026-12-16. */
export function dayKey(d: Date) {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function mealAt(d: Date): Meal {
  const h = d.getHours();
  if (h >= 4 && h < 11) return 'breakfast';
  if (h >= 11 && h < 16) return 'lunch';
  if (h >= 17 && h < 22) return 'dinner';
  return 'snack';
}

export const formatNumber = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
