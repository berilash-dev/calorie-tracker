import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { checkBody, cmToFeet, feetToCm, kgToLb, lbToKg, readNumber, type Activity, type Errors, type Goal, type Profile, type Sex, type Units } from './calories';
import { f, heading, themed } from './theme';
import { Alert, Button, Card, Choice, Field } from './ui';

const trim = (n: number) => String(Math.round(n * 10) / 10);

export function ProfileScreen({ profile, onSave }: { profile: Profile | null; onSave: (p: Profile) => Promise<void> }) {
  const { s } = useStyles();
  const start = profile ? cmToFeet(profile.heightCm) : null;
  const [name, setName] = useState(profile?.name ?? '');
  const [sex, setSex] = useState<Sex>(profile?.sex ?? 'female');
  const [age, setAge] = useState(profile ? String(profile.age) : '');
  const [units, setUnits] = useState<Units>(profile?.units ?? 'metric');
  const [cm, setCm] = useState(profile ? trim(profile.heightCm) : '');
  const [ft, setFt] = useState(start ? String(start.ft) : '');
  const [inches, setInches] = useState(start ? String(start.inches) : '');
  const [weight, setWeight] = useState(profile ? trim(profile.units === 'metric' ? profile.weightKg : kgToLb(profile.weightKg)) : '');
  const [activity, setActivity] = useState<Activity>(profile?.activity ?? 'light');
  const [goal, setGoal] = useState<Goal>(profile?.goal ?? 'maintain');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // Switching units converts whatever has been typed, so nothing is lost.
  function changeUnits(next: Units) {
    if (next === units) return;
    const w = readNumber(weight);
    if (!Number.isNaN(w)) setWeight(trim(next === 'imperial' ? kgToLb(w) : lbToKg(w)));
    if (next === 'imperial') {
      const h = readNumber(cm);
      if (!Number.isNaN(h)) { const f = cmToFeet(h); setFt(String(f.ft)); setInches(String(f.inches)); }
    } else {
      const h = feetToCm(readNumber(ft), readNumber(inches || '0'));
      if (!Number.isNaN(h)) setCm(trim(h));
    }
    setUnits(next);
    setErrors({});
  }

  async function save() {
    const metric = units === 'metric';
    const ageN = readNumber(age);
    const heightCm = metric ? readNumber(cm) : feetToCm(readNumber(ft), readNumber(inches || '0'));
    const weightKg = metric ? readNumber(weight) : lbToKg(readNumber(weight));
    const found = checkBody(ageN, heightCm, weightKg);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSave({ name: name.trim(), sex, age: ageN, heightCm, weightKg, activity, goal, units });
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  const metric = units === 'metric';
  return (
    <>
      <View style={s.intro}>
        <Text accessibilityRole="header" style={s.title}>{profile ? 'Edit your profile' : 'Set up your profile'}</Text>
        <Text style={s.text}>We use these details to work out how many calories your body needs each day.</Text>
      </View>
      <Card title="About you">
        <Field label="Name (optional)" value={name} onChangeText={setName} autoComplete="given-name" maxLength={40} />
        <Choice label="Sex, used by the calorie formula" value={sex} onChange={setSex}
          options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }]} />
        <Field label="Age" unit="years" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} error={errors.age} shake={errors} />
      </Card>
      <Card title="Your body">
        <Choice label="Units" value={units} onChange={changeUnits}
          options={[{ value: 'metric', label: 'kg and cm' }, { value: 'imperial', label: 'lb and ft' }]} />
        {metric ? (
          <Field label="Height" unit="cm" value={cm} onChangeText={setCm} keyboardType="decimal-pad" maxLength={5} error={errors.height} shake={errors} />
        ) : (
          <View style={s.row}>
            <Field label="Height" unit="ft" value={ft} onChangeText={setFt} keyboardType="number-pad" maxLength={1} error={errors.height} shake={errors} />
            <Field label="Inches" unit="in" value={inches} onChangeText={setInches} keyboardType="decimal-pad" maxLength={4} />
          </View>
        )}
        <Field label="Weight" unit={metric ? 'kg' : 'lb'} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" maxLength={5} error={errors.weight} shake={errors} />
      </Card>
      <Card title="Your week">
        <Choice stacked label="How active are you in a normal week?" value={activity} onChange={setActivity} options={[
          { value: 'sedentary', label: 'Mostly sitting', detail: 'Little or no exercise', icon: 'seat-outline' },
          { value: 'light', label: 'Lightly active', detail: 'Exercise 1 to 3 days a week', icon: 'walk' },
          { value: 'moderate', label: 'Moderately active', detail: 'Exercise 3 to 5 days a week', icon: 'bike' },
          { value: 'active', label: 'Very active', detail: 'Hard exercise 6 or 7 days a week', icon: 'run' },
          { value: 'veryActive', label: 'Extremely active', detail: 'Physical job plus hard training', icon: 'dumbbell' },
        ]} />
      </Card>
      <Card title="Your goal">
        <Choice label="What would you like to do with your weight?" value={goal} onChange={setGoal}
          options={[{ value: 'lose', label: 'Lose', icon: 'trending-down' }, { value: 'maintain', label: 'Maintain', icon: 'equal' }, { value: 'gain', label: 'Gain', icon: 'trending-up' }]} />
      </Card>
      {Object.keys(errors).length ? <Alert>Please fix the highlighted boxes above.</Alert> : null}
      {failed ? <Alert>{"Your profile couldn't be saved. Please try again."}</Alert> : null}
      <Button onPress={save} disabled={busy}>Calculate my calories</Button>
    </>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  intro: { gap: 6 },
  title: heading(c),
  text: { ...f.regular, fontSize: 16, lineHeight: 23, color: c.soft },
  row: { flexDirection: 'row', gap: 12 },
}));
