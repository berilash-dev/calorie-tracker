import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { AmountFields } from '@/AmountFields';
import { mealAt, parseAmount, searchFoods, type Entry, type Food, type Meal } from '@/food';
import { FOODS } from '@/foods';
import { Appear, Press, Shimmer, useStill } from '@/motion';
import { Page } from '@/Page';
import { PlateArt } from '@/PlateArt';
import { showSaved } from '@/Saved';
import { ScanError, scanMeal } from '@/scan';
import { newId, useStore } from '@/store';
import { f, heading, themed } from '@/theme';
import { Alert, Button, Card, Field, Icon, MealChoice } from '@/ui';
import { GAP, useWindowLock } from '@/Window';

type Item = { key: string; food: Food; amount: string; unitLabel: string };
const toItem = (food: Food): Item => ({ key: newId(), food, amount: '', unitLabel: food.units[0].label });

export default function Scan() {
  const { c, s } = useStyles();
  const { addEntries, myFoods } = useStore();
  const [meal, setMeal] = useState<Meal>(() => mealAt(new Date()));
  const [photo, setPhoto] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [at, setAt] = useState(0);
  const [from, setFrom] = useState<'left' | 'right'>('right'); // the side the next question slides in from
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0); // goes up with each mistake, so the box shakes every time
  const still = useStill();
  const [swapping, setSwapping] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const item = items[at];
  const art = Math.min(useWindowDimensions().width - 2 * GAP, 560) - 42; // less the space at the sides and the thin edge

  const go = useCallback((index: number, side: 'left' | 'right' = 'right') => {
    setFrom(side);
    setAt(index);
    setError('');
    setSwapping(false);
    setSearch('');
  }, []);

  useWindowLock(scanning || items.length > 0);

  // Android's Back button goes to the previous item, so typed amounts aren't lost.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (at === 0) return false;
      go(at - 1, 'left');
      return true;
    });
    return () => sub.remove();
  }, [at, go]);

  async function start(source: 'camera' | 'library') {
    if (busy.current) return;
    busy.current = true;
    setError('');
    try {
      if (source === 'camera') {
        const allowed = await ImagePicker.requestCameraPermissionsAsync();
        if (!allowed.granted) throw new ScanError('The app needs permission to use your camera. You can allow it in your phone settings, or choose a photo instead.');
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8 };
      const picked = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (picked.canceled) return;
      setPhoto(picked.assets[0].uri);
      setScanning(true);
      const foods = await scanMeal(picked.assets[0]);
      setItems(foods.map(toItem));
      go(0);
    } catch (e) {
      if (!(e instanceof ScanError)) console.warn('Photo failed:', e);
      setPhoto(null);
      setError(e instanceof ScanError ? e.message : "That photo couldn't be opened. Please try another one.");
    } finally {
      setScanning(false);
      busy.current = false;
    }
  }

  const change = (next: Partial<Item>) => {
    setError('');
    setItems((all) => all.map((x, i) => (i === at ? { ...x, ...next } : x)));
  };

  const wrong = (text: string) => { setError(text); setTries((n) => n + 1); };

  async function log(all: Item[]) {
    if (busy.current) return;
    const entries: Entry[] = [];
    for (const [i, x] of all.entries()) {
      const unit = x.food.units.find((u) => u.label === x.unitLabel) ?? x.food.units[0];
      const parsed = parseAmount(x.amount, unit);
      if ('error' in parsed) { go(i); wrong(parsed.error); return; }
      entries.push({ id: x.key, meal, food: x.food, amount: parsed.amount, unit });
    }
    busy.current = true;
    setSaving(true);
    try {
      await addEntries(entries);
      router.dismissTo('/');
      showSaved(`Added to ${meal}`);
    } catch {
      setError("Your meal couldn't be saved. Please try again.");
      setSaving(false);
      busy.current = false;
    }
  }

  function next() {
    const unit = item.food.units.find((u) => u.label === item.unitLabel) ?? item.food.units[0];
    const parsed = parseAmount(item.amount, unit);
    if ('error' in parsed) return wrong(parsed.error);
    if (at + 1 < items.length) go(at + 1);
    else void log(items);
  }

  function removeItem() {
    const rest = items.filter((_, i) => i !== at);
    setItems(rest);
    if (!rest.length) { setPhoto(null); go(0); return; }
    if (at < rest.length) return go(at);
    go(rest.length - 1);
    void log(rest);
  }

  if (scanning) {
    return (
      <Page key="looking">
        <Appear>{photo ? <View style={s.photo}><Image source={{ uri: photo }} style={s.fill} accessibilityLabel="Your meal" /><Shimmer /></View> : null}</Appear>
        <View style={s.looking}>
          {still || !photo ? <ActivityIndicator color={c.accentText} size="large" /> : null}
          <Text accessibilityLiveRegion="polite" style={s.lookingText}>Looking for the foods on your plate</Text>
        </View>
      </Page>
    );
  }

  if (!item) {
    return (
      <Page>
        <PlateArt width={art} />
        <View style={s.intro}>
          <Text accessibilityRole="header" style={s.title}>Photograph your meal</Text>
          <Text style={s.text}>{"Get the whole plate in view, in good light. Then we'll ask how much of each food you had."}</Text>
        </View>
        {error ? <Alert>{error}</Alert> : null}
        <Card><MealChoice value={meal} onChange={setMeal} /></Card>
        <Button icon="camera" onPress={() => void start('camera')}>Take a photo</Button>
        <Button kind="second" icon="image-outline" onPress={() => void start('library')}>Choose a photo</Button>
        <Button kind="plain" onPress={() => router.push({ pathname: '/add', params: { meal } })}>Add food without a photo</Button>
        <Text style={s.small}>{"A small copy of your photo is sent to an AI service run by Cloudflare to find the foods. This app doesn't save the photo."}</Text>
      </Page>
    );
  }

  const last = at + 1 === items.length;
  const matches = search.trim() ? searchFoods([...myFoods, ...FOODS], search).slice(0, 6) : [];
  return (
    <Page key={item.key}>
      <View style={s.steps}>{items.map((x, i) => <View key={x.key} style={[s.stepBar, i <= at && s.stepOn]} />)}</View>
      <Appear from={from} style={s.stack}>
      <View style={s.top}>
        {photo ? <Image source={{ uri: photo }} style={s.thumb} accessibilityLabel="Your meal" /> : null}
        <View style={s.grow}>
          <Text style={s.count}>Item {at + 1} of {items.length}</Text>
          <Text accessibilityRole="header" style={s.title}>How much {item.food.name.toLowerCase()}?</Text>
        </View>
      </View>
      {swapping ? (
        <Appear><Card>
          <Field label="What is it really?" value={search} onChangeText={setSearch} autoCorrect={false} autoFocus />
          {matches.map((m) => (
            <Press sink={0.98} key={m.id} accessibilityRole="button" style={s.match}
              onPress={() => { change({ food: m, amount: '', unitLabel: m.units[0].label }); setSwapping(false); setSearch(''); }}>
              <Text style={s.matchText}>{m.name}</Text><Icon name="check" />
            </Press>
          ))}
          {search.trim() && !matches.length ? <Text style={s.text}>No match. Remove this item and add it by hand after logging.</Text> : null}
          <Button kind="plain" onPress={() => setSwapping(false)}>Keep {item.food.name.toLowerCase()}</Button>
        </Card></Appear>
      ) : (
        <>
          <AmountFields food={item.food} amount={item.amount} unitLabel={item.unitLabel} error={error} tries={tries} onDone={next}
            onAmount={(amount) => change({ amount })} onUnit={(unitLabel) => change({ unitLabel, amount: '' })} />
          {item.food.estimated ? <Text style={s.small}>The AI estimated the calories for this food, so treat them as a guide.</Text> : null}
          <Button icon={last ? 'check' : undefined} onPress={next} disabled={saving}>{last ? 'Log this meal' : 'Next item'}</Button>
          <View style={s.links}>
            <Button kind="plain" icon="swap-horizontal" onPress={() => setSwapping(true)}>Wrong food?</Button>
            <Button kind="plain" icon="close" onPress={removeItem}>{"I didn't have this"}</Button>
            {at > 0 ? <Button kind="plain" icon="arrow-left" onPress={() => go(at - 1, 'left')}>Previous item</Button> : null}
          </View>
        </>
      )}
      </Appear>
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  intro: { gap: 6 },
  title: { ...heading(c), fontSize: 28, lineHeight: 33 },
  text: { ...f.regular, fontSize: 16, lineHeight: 23, color: c.soft },
  small: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft },
  photo: { width: '100%', aspectRatio: 1, borderRadius: 20, backgroundColor: c.line, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  looking: { alignItems: 'center', gap: 14, paddingVertical: 12 },
  lookingText: { ...f.semi, fontSize: 18, textAlign: 'center', color: c.ink },
  stack: { gap: 12 },
  steps: { flexDirection: 'row', gap: 6 },
  stepBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: c.line },
  stepOn: { backgroundColor: c.accent },
  top: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  thumb: { width: 84, height: 84, borderRadius: 18, backgroundColor: c.line },
  grow: { flex: 1 },
  count: { ...f.semi, fontSize: 15, color: c.soft },
  match: { flexDirection: 'row', alignItems: 'center', minHeight: 52, borderBottomWidth: 1, borderColor: c.line },
  matchText: { ...f.semi, flex: 1, fontSize: 16, color: c.ink },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
}));
