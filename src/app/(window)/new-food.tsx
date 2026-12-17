import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { readNumber } from '@/calories';
import { GRAM } from '@/foods';
import { Page } from '@/Page';
import { newId, useStore } from '@/store';
import { f as font, themed } from '@/theme';
import { Alert, Button, Card, Choice, Field } from '@/ui';

type Box = 'name' | 'kcal' | 'protein' | 'carbs' | 'fat';

export default function NewFood() {
  const { s } = useStyles();
  const params = useLocalSearchParams<{ meal?: string; name?: string }>();
  const { addFood } = useStore();
  const [name, setName] = useState(params.name ?? '');
  const [basis, setBasis] = useState<'serving' | 'grams'>('serving');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [error, setError] = useState('');
  // The box that needs fixing. A new object on each try, so it shakes every time.
  const [wrong, setWrong] = useState<{ box: Box; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);

  const mark = (box: Box) => (wrong?.box === box ? { error: wrong.text, shake: wrong } : {});
  const typing = (set: (t: string) => void) => (t: string) => { set(t); setWrong(null); };

  async function save() {
    const max = basis === 'grams' ? 900 : 5000;
    const [k, p, ch, f] = [readNumber(kcal), ...[protein, carbs, fat].map((t) => (t.trim() ? readNumber(t) : 0))];
    if (!name.trim()) return setWrong({ box: 'name', text: 'Give the food a name.' });
    if (!(k >= 0 && k <= max)) return setWrong({ box: 'kcal', text: `Enter calories from 0 to ${max}.` });
    const most = basis === 'grams' ? 100 : 1000;
    const odd = ([['protein', p], ['carbs', ch], ['fat', f]] as const).find(([, n]) => !(n >= 0 && n <= most));
    if (odd) return setWrong({ box: odd[0], text: `Enter 0 to ${most}.` });
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    const id = `my-${newId()}`;
    try {
      // A serving is stored as 100 parts, so the same maths works for both kinds.
      await addFood({ id, name: name.trim(), mine: true, per100: { kcal: k, protein: p, carbs: ch, fat: f }, units: [basis === 'grams' ? GRAM : { label: 'serving', grams: 100 }] });
      router.replace({ pathname: '/amount', params: { food: id, meal: params.meal } });
    } catch {
      setError("That couldn't be saved. Please try again.");
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <Page>
      <Text style={s.text}>{"Copy the numbers from the food's label. You'll find it in the list next time."}</Text>
      <Card>
        <Field label="Food name" value={name} onChangeText={typing(setName)} maxLength={60} {...mark('name')} />
        <Choice label="The numbers are for" value={basis} onChange={(v) => { setBasis(v); setWrong(null); }}
          options={[{ value: 'serving', label: '1 serving' }, { value: 'grams', label: '100 g' }]} />
        <Field label="Calories" value={kcal} onChangeText={typing(setKcal)} keyboardType="decimal-pad" maxLength={6} {...mark('kcal')} />
      </Card>
      <Card title="Nutrients (optional)">
        <Field label="Protein" unit="g" value={protein} onChangeText={typing(setProtein)} keyboardType="decimal-pad" maxLength={5} {...mark('protein')} />
        <Field label="Carbs" unit="g" value={carbs} onChangeText={typing(setCarbs)} keyboardType="decimal-pad" maxLength={5} {...mark('carbs')} />
        <Field label="Fat" unit="g" value={fat} onChangeText={typing(setFat)} keyboardType="decimal-pad" maxLength={5} {...mark('fat')} />
      </Card>
      {error ? <Alert>{error}</Alert> : null}
      <Button onPress={save} disabled={busy}>Save and enter amount</Button>
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({ text: { ...font.regular, fontSize: 16, lineHeight: 23, color: c.soft } }));
