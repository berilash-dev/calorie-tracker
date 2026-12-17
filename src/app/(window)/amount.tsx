import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { AmountFields } from '@/AmountFields';
import { mealAt, MEALS, parseAmount, type Meal } from '@/food';
import { FOODS } from '@/foods';
import { Page } from '@/Page';
import { showSaved } from '@/Saved';
import { newId, useStore } from '@/store';
import { heading, themed } from '@/theme';
import { Button, Card, MealChoice } from '@/ui';

export default function Amount() {
  const { s } = useStyles();
  const params = useLocalSearchParams<{ food?: string; entry?: string; meal?: string }>();
  const { day, myFoods, putEntry, removeEntry } = useStore();
  const [old] = useState(() => day.entries.find((e) => e.id === params.entry));
  const food = old?.food ?? [...myFoods, ...FOODS].find((f) => f.id === params.food);
  const [amount, setAmount] = useState(old ? String(old.amount) : '');
  const [unitLabel, setUnitLabel] = useState(old?.unit.label ?? food?.units[0].label ?? 'g');
  const [meal, setMeal] = useState<Meal>(old?.meal ?? MEALS.find((m) => m.value === params.meal)?.value ?? mealAt(new Date()));
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0); // goes up with each mistake, so the box shakes every time
  const [busy, setBusy] = useState(false);
  const saving = useRef(false); // blocks a second quick tap before the button is disabled

  if (!food) return <Page><Text style={s.name}>This food is no longer here.</Text><Button onPress={() => router.dismissTo('/')}>Back to today</Button></Page>;

  const unit = food.units.find((u) => u.label === unitLabel) ?? food.units[0];

  async function run(job: () => Promise<void>, done?: string) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      await job();
      router.dismissTo('/');
      if (done) showSaved(done);
    } catch {
      setError("That couldn't be saved. Please try again.");
      saving.current = false;
      setBusy(false);
    }
  }
  function save() {
    const parsed = parseAmount(amount, unit);
    if ('error' in parsed) { setError(parsed.error); setTries((n) => n + 1); return; }
    void run(() => putEntry({ id: old?.id ?? newId(), meal, food: food!, amount: parsed.amount, unit }), old ? 'Changes saved' : `Added to ${meal}`);
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={s.name}>{food.name}</Text>
      <AmountFields food={food} amount={amount} unitLabel={unitLabel} error={error} tries={tries} onDone={save}
        onUnit={(v) => { setUnitLabel(v); setAmount(''); setError(''); }} onAmount={(v) => { setAmount(v); setError(''); }} />
      <Card><MealChoice value={meal} onChange={setMeal} /></Card>
      <Button onPress={save} disabled={busy}>{old ? 'Save changes' : 'Add to today'}</Button>
      {old ? <Button kind="danger" icon="trash-can-outline" disabled={busy} onPress={() => void run(() => removeEntry(old.id))}>Remove from today</Button> : null}
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({ name: { ...heading(c) } }));
