import { router } from 'expo-router';
import { useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { gymDays } from '@/gym';
import { setGym, useGym } from '@/gymStore';
import { weekDays, weekStart } from '@/history';
import { Press, useSpring } from '@/motion';
import { TabPage } from '@/Page';
import { useStore } from '@/store';
import { f, themed } from '@/theme';
import { Alert, Icon } from '@/ui';
import { WeekTicks } from '@/WeekTicks';

/** One big button to tick today, and the week so far. */
export default function Gym() {
  const { c, s } = useStyles();
  const { date: today } = useStore();
  const log = useGym();
  const [failed, setFailed] = useState(false);
  const size = Math.min(useWindowDimensions().width - 110, 270);
  const went = !!log?.[today];
  const fill = useSpring(went ? 1 : 0);
  if (!log) return <TabPage title="Gym"><View /></TabPage>;
  const flip = (date: string) => { setGym(date, log[date] ? null : true).then(() => setFailed(false)).catch(() => setFailed(true)); };
  const month = gymDays(log, today.slice(0, 7)), year = gymDays(log, today.slice(0, 4));

  return (
    <TabPage title="Gym" detail={went ? 'You went today' : 'Did you go today?'} spread>
      <Press sink={0.94} accessibilityRole="checkbox" aria-checked={went} accessibilityLabel="I went to the gym today" onPress={() => flip(today)} style={[s.big, { width: size, height: size, borderRadius: size / 2 }]}>
        <Animated.View style={[s.fill, { borderRadius: size / 2, transform: [{ scale: fill }] }]} />
        {went ? <Icon name="check-bold" size={size * 0.46} color={c.onAccent} /> : <Text maxFontSizeMultiplier={1.2} style={s.ask}>Tap to tick</Text>}
      </Press>
      {failed ? <Alert>{"That couldn't be saved. Please try again."}</Alert> : null}
      <WeekTicks onPress={flip} days={weekDays(weekStart(today)).map((date) => ({ date, done: !!log[date], today: date === today, future: date > today, says: log[date] ? 'gym day, tap to remove' : 'no gym, tap to add' }))} />
      <Press sink={0.97} accessibilityRole="button" accessibilityHint="Opens your gym progress" onPress={() => router.push('/gym-progress')} style={s.counts}>
        <View style={s.count}><Text style={s.number}>{month}</Text><Text style={s.soft}>this month</Text></View>
        <View style={s.count}><Text style={s.number}>{year}</Text><Text style={s.soft}>this year</Text></View>
        <Icon name="chevron-right" color={c.soft} />
      </Press>
    </TabPage>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  big: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: c.raised },
  fill: { ...StyleSheet.absoluteFill, backgroundColor: c.accent },
  ask: { ...f.bold, fontSize: 26, letterSpacing: -0.5, color: c.ink },
  counts: { flexDirection: 'row', alignItems: 'center', minHeight: 64 },
  count: { flex: 1 },
  number: { ...f.bold, fontSize: 40, lineHeight: 46, letterSpacing: -1.5, color: c.ink },
  soft: { ...f.medium, fontSize: 15, lineHeight: 20, color: c.soft },
}));
