import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { formatNumber as show } from '@/food';
import { addDays, weekLabel, weekResult, weekStart } from '@/history';
import { ListRow } from '@/ListRow';
import { Appear, Press } from '@/motion';
import { TabPage } from '@/Page';
import { useStore } from '@/store';
import { card, f, themed } from '@/theme';
import { Alert, Button, Icon } from '@/ui';
import { useWeek } from '@/useWeek';
import { WeekTicks } from '@/WeekTicks';

/** One number for the week and a tick for each day with food. The rest is inside. */
export default function History() {
  const { c, s } = useStyles();
  const { date: today, profile } = useStore();
  const [back, setBack] = useState(0); // weeks before this one
  const [from, setFrom] = useState<'below' | 'left' | 'right'>('below'); // the side the next week slides in from
  const start = addDays(weekStart(today), -7 * back);
  const { days, first, failed, retry } = useWeek(start);
  if (!profile) return null;
  const result = days ? weekResult(days) : null;
  const move = (by: 1 | -1) => { setFrom(by > 0 ? 'left' : 'right'); setBack(back + by); };

  return (
    <TabPage title={weekLabel(start, today)} spread actions={
      <>
        <Arrow icon="chevron-left" label="Week before" disabled={!first || weekStart(first) >= start} onPress={() => move(1)} />
        <Arrow icon="chevron-right" label="Week after" disabled={back === 0} onPress={() => move(-1)} />
      </>
    }>
      {!days && !failed ? <View style={s.loading}><ActivityIndicator color={c.accentText} /></View> : null}
      {failed ? <View style={s.stack}><Alert>{"This week couldn't be opened."}</Alert><Button onPress={retry}>Try again</Button></View> : null}
      {days && result ? (
        <Appear key={start} from={from} style={s.week}>
          <View style={s.headline}>
            <Text maxFontSizeMultiplier={1.15} style={[s.big, result.average === null && s.none]}>{result.average === null ? '0' : show(Math.abs(result.under))}</Text>
            <Text style={s.under}>{result.average === null ? 'no full days yet' : result.under === 0 ? 'right at maintenance' : `calories ${result.under > 0 ? 'under' : 'over'} maintenance`}</Text>
          </View>
          <WeekTicks onPress={(date) => router.push({ pathname: '/day', params: { date } })}
            days={days.map((d) => {
              const logged = d.eaten > 0 || d.state === 'logged';
              return { date: d.date, done: logged, today: d.state === 'today', future: d.state === 'future', off: !logged, says: logged ? `${show(d.eaten)} calories eaten` : 'nothing logged' };
            })} />
          <View style={s.list}>
            <ListRow first label="See the days" onPress={() => router.push({ pathname: '/week', params: { start } })} />
            <ListRow label="Last 5 weeks" onPress={() => router.push('/weeks')} />
          </View>
        </Appear>
      ) : null}
    </TabPage>
  );
}

function Arrow({ icon, label, disabled, onPress }: { icon: 'chevron-left' | 'chevron-right'; label: string; disabled: boolean; onPress: () => void }) {
  const { c, s } = useStyles();
  return (
    <Press sink={0.88} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[s.arrow, disabled && s.off]}>
      <Icon name={icon} size={28} color={c.ink} />
    </Press>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  arrow: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: c.raised },
  off: { opacity: 0.35 },
  loading: { minHeight: 400, justifyContent: 'center' },
  stack: { gap: 16 },
  week: { flexGrow: 1, justifyContent: 'space-evenly', gap: 28 },
  headline: { alignItems: 'center' },
  big: { ...f.bold, color: c.ink, fontSize: 84, lineHeight: 92, letterSpacing: -3.5 },
  none: { color: c.soft },
  under: { ...f.medium, color: c.soft, fontSize: 17, textAlign: 'center' },
  list: { ...card(c), paddingVertical: 0 },
}));
