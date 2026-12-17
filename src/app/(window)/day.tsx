import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { calculatePlan } from '@/calories';
import { formatNumber as show, total, type Day } from '@/food';
import { isDayKey, shortDate, weekday } from '@/history';
import { Meals } from '@/Meals';
import { Nutrients } from '@/Nutrients';
import { Page } from '@/Page';
import { loadDay } from '@/storage';
import { useStore } from '@/store';
import { f, heading, themed } from '@/theme';
import { Alert, Button, Card } from '@/ui';

/** Everything eaten on one day. Today's can be changed; past days are only for reading. */
export default function OneDay() {
  const { c, s } = useStyles();
  const { date = '' } = useLocalSearchParams<{ date: string }>();
  const valid = isDayKey(date);
  const store = useStore();
  const today = date === store.date;
  const [past, setPast] = useState<Day | null>(null);
  const day = today ? store.day : past;
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!valid || today) return;
    let current = true;
    loadDay(date).then((d) => { if (current) setPast(d); }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [date, valid, today, attempt]);

  if (!valid || failed) {
    return (
      <Page>
        <Alert>{"This day couldn't be opened."}</Alert>
        {valid ? <Button onPress={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</Button> : null}
      </Page>
    );
  }
  if (!day) return <Page><ActivityIndicator color={c.accentText} /></Page>;

  const eaten = total(day.entries);
  const under = day.maintenance === null ? null : Math.round(day.maintenance) - Math.round(eaten.kcal);
  if (today && store.profile) {
    const plan = calculatePlan(store.profile, store.active), left = plan.target - Math.round(eaten.kcal);
    return (
      <Page>
        <View style={s.top}>
          <Text accessibilityRole="header" style={s.title}>Today</Text>
          <Text style={s.kcal}>{show(Math.abs(left))} calories {left >= 0 ? 'left' : 'over'}</Text>
          <Text style={s.soft}>{show(eaten.kcal)} eaten of {show(plan.target)}{store.active === null ? '' : `, which includes ${show(store.active)} burned by moving`}</Text>
        </View>
        <Card><Nutrients of={eaten} /></Card>
        <Meals entries={day.entries}
          onAdd={(meal) => router.push({ pathname: '/add', params: { meal } })}
          onOpen={(e) => router.push({ pathname: '/amount', params: { entry: e.id } })} />
      </Page>
    );
  }
  return (
    <Page>
      <View style={s.top}>
        <Text accessibilityRole="header" style={s.title}>{weekday(date)}, {shortDate(date)}</Text>
        {day.entries.length ? <Text style={s.kcal}>{show(eaten.kcal)} calories eaten</Text> : <Text style={s.soft}>Nothing was logged on this day.</Text>}
        {under !== null && day.entries.length ? (
          <Text style={s.soft}>{under === 0 ? 'Right at' : `${show(Math.abs(under))} ${under > 0 ? 'under' : 'over'}`} your maintenance of {show(day.maintenance!)}</Text>
        ) : null}
      </View>
      {day.entries.length ? <Card><Nutrients of={eaten} /></Card> : null}
      {day.entries.length ? <Meals entries={day.entries} /> : null}
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  top: { gap: 4 },
  title: heading(c),
  kcal: { ...f.bold, fontSize: 18, color: c.ink },
  soft: { ...f.regular, fontSize: 15, lineHeight: 21, color: c.soft },
}));
