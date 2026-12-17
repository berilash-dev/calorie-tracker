// All calorie maths lives here, with no screen code, so it can be tested alone.
// Everything is stored in kg and cm; pounds and feet are only for display.

export type Sex = 'female' | 'male';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type Goal = 'lose' | 'maintain' | 'gain';
export type Units = 'metric' | 'imperial';

export type Profile = {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: Goal;
  units: Units;
};

const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

// Daily targets are never set below these amounts.
const MINIMUM: Record<Sex, number> = { female: 1200, male: 1500 };

const roundTo10 = (n: number) => Math.round(n / 10) * 10;

/** Calories the body uses at complete rest (Mifflin-St Jeor, for adults). */
export function restingCalories(p: Pick<Profile, 'sex' | 'age' | 'heightCm' | 'weightKg'>) {
  return 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
}

export function bmi(p: Pick<Profile, 'heightCm' | 'weightKg'>) {
  return p.weightKg / (p.heightCm / 100) ** 2;
}

export type Plan = {
  resting: number;
  maintenance: number;
  target: number;
  note: 'underweight' | 'minimum' | null;
};

/**
 * A day's maintenance when the phone has measured the movement. Digesting food uses about a tenth of everything
 * burned, which the phone doesn't see, so the resting part is raised to cover it.
 */
export const measuredCalories = (resting: number, active: number) => resting / 0.9 + Math.min(Math.max(active, 0), 8000);

/** Without `active`, the calories burned by moving are estimated from the activity level in the profile. */
export function calculatePlan(p: Profile, active: number | null = null): Plan {
  const resting = restingCalories(p);
  const exact = active === null ? resting * ACTIVITY_FACTOR[p.activity] : measuredCalories(resting, active);
  const maintenance = roundTo10(exact);
  let target = maintenance;
  let note: Plan['note'] = null;

  if (p.goal === 'gain') target = roundTo10(exact * 1.1);
  if (p.goal === 'lose') {
    if (bmi(p) < 18.5) {
      note = 'underweight';
    } else {
      target = roundTo10(exact * 0.85);
      const floor = Math.min(MINIMUM[p.sex], maintenance);
      if (target < floor) {
        target = floor;
        note = 'minimum';
      }
    }
  }
  return { resting: roundTo10(resting), maintenance, target, note };
}

const KG_PER_LB = 0.45359237;
const CM_PER_INCH = 2.54;
export const lbToKg = (lb: number) => lb * KG_PER_LB;
export const kgToLb = (kg: number) => kg / KG_PER_LB;
export const feetToCm = (ft: number, inches: number) => (ft * 12 + inches) * CM_PER_INCH;
export function cmToFeet(cm: number) {
  const total = Math.round(cm / CM_PER_INCH);
  return { ft: Math.floor(total / 12), inches: total % 12 };
}

/** Reads a typed number. Accepts a decimal comma; returns NaN for anything else. */
export function readNumber(text: string) {
  const t = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

export type Errors = Partial<Record<'age' | 'height' | 'weight', string>>;

export function checkBody(age: number, heightCm: number, weightKg: number): Errors {
  const e: Errors = {};
  if (!(Number.isInteger(age) && age >= 18 && age <= 100))
    e.age = 'Enter an age from 18 to 100. The formula is made for adults.';
  if (!(heightCm >= 120 && heightCm <= 230)) e.height = 'Check your height.';
  if (!(weightKg >= 30 && weightKg <= 300)) e.weight = 'Check your weight.';
  return e;
}
