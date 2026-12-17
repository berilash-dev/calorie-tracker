import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { calculatePlan } from '@/calories';
import { formatNumber as show } from '@/food';
import { isDayKey, shortDate, weekday, weekLabel, weekResult, weekStart, type DayResult } from '@/history';
import { Press } from '@/motion';
import { Page } from '@/Page';
import { useStore } from '@/store';
import { card, f, heading, themed } from '@/theme';
import { Alert, Button, Card, Icon } from '@/ui';
import { useWeek } from '@/useWeek';
import { WeekChart } from '@/WeekChart';

/** A week's chart, average and days. */
export default function Week() {
  const { c, s } = useStyles();
  const { date: today, profile, active } = useStore();
  const { start: asked = '' } = useLocalSearchParams<{ start: string }>();
  const start = weekStart(isDayKey(asked) ? asked : today);
  const { days, failed, retry } = useWeek(start);
  if (!profile) return null;
  if (failed) return <Page><Alert>{"This week couldn't be opened."}</Alert><Button onPress={retry}>Try again</Button></Page>;
  if (!days) return <Page><ActivityIndicator color={c.accentText} /></Page>;
  const result = weekResult(days);
  const open = (d: DayResult) => router.push({ pathname: '/day', params: { date: d.date } });
  return (
    <Page>
      <Text accessibilityRole="header" style={s.title}>{weekLabel(start, today)}</Text>
      {result.average === null ? null : <Text style={s.lead}>{show(result.average)} calories a day on average, over {result.days} full {result.days === 1 ? 'day' : 'days'}</Text>}
      <Card><WeekChart days={days} maintenance={calculatePlan(profile, active).maintenance} onOpen={open} /></Card>
      <View style={s.list}>
        {days.filter((d) => d.state !== 'future').reverse().map((d, i) => <Row key={d.date} d={d} first={i === 0} onOpen={open} />)}
      </View>
      <Text style={s.soft}>Only finished days with food logged are counted. Anything you forgot to log will make a deficit look bigger than it was.</Text>
    </Page>
  );
}

function Row({ d, first, onOpen }: { d: DayResult; first: boolean; onOpen: (d: DayResult) => void }) {
  const { c, s } = useStyles();
  const empty = d.eaten === 0 && d.state !== 'logged';
  const note = d.state === 'today' ? 'So far' : d.under === null ? '' : d.under === 0 ? 'At maintenance' : `${show(Math.abs(d.under))} ${d.under > 0 ? 'under' : 'over'}`;
  return (
    <Press sink={0.98} accessibilityRole="button" disabled={empty} onPress={() => onOpen(d)} style={[s.row, first && s.rowFirst]}>
      <View style={s.grow}>
        <Text style={s.day}>{d.state === 'today' ? 'Today' : weekday(d.date)}</Text>
        <Text style={s.soft}>{shortDate(d.date)}</Text>
      </View>
      {empty ? <Text style={s.soft}>Nothing logged</Text> : (
        <>
          <View style={s.numbers}><Text style={s.eaten}>{show(d.eaten)}</Text>{note ? <Text style={s.soft}>{note}</Text> : null}</View>
          <Icon name="chevron-right" color={c.soft} />
        </>
      )}
    </Press>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  title: heading(c),
  lead: { ...f.medium, fontSize: 16, lineHeight: 22, color: c.soft, marginTop: -8 },
  list: { ...card(c), paddingVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 64, paddingVertical: 10, borderTopWidth: 1, borderColor: c.line },
  rowFirst: { borderTopWidth: 0 },
  grow: { flex: 1 },
  day: { ...f.semi, fontSize: 16, color: c.ink },
  soft: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft },
  numbers: { alignItems: 'flex-end' },
  eaten: { ...f.bold, fontSize: 18, color: c.ink },
}));
