import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { addMonths, gymDays, monthName, monthRows } from '@/gym';
import { setGym, useGym } from '@/gymStore';
import { canPinWidget } from '@/homeWidget';
import { shortDate, weekday, weekDays, weekStart } from '@/history';
import { Press } from '@/motion';
import { Page } from '@/Page';
import { useStore } from '@/store';
import { f, themed } from '@/theme';
import { Alert, Button, Card, Icon } from '@/ui';
import { YearDots } from '@/YearDots';

/** How often the person went to the gym, by month and by year. */
export default function GymProgress() {
  const { c, s } = useStyles();
  const { date: today } = useStore();
  const log = useGym();
  const [back, setBack] = useState(0); // months before this one
  const [failed, setFailed] = useState(false);
  if (!log) return <Page><ActivityIndicator color={c.accentText} /></Page>;

  const now = today.slice(0, 7), month = addMonths(now, -back), year = month.slice(0, 4);
  const inMonth = gymDays(log, month), inYear = gymDays(log, year);
  const first = Object.keys(log).filter((d) => log[d]).sort()[0];
  // Going back as far as last January, or the first gym day if that is earlier, leaves room to fill in older days.
  const earliest = [`${Number(now.slice(0, 4)) - 1}-01`, first?.slice(0, 7) ?? now].sort()[0];
  const flip = (date: string) => { setGym(date, log[date] ? null : true).then(() => setFailed(false)).catch(() => setFailed(true)); };

  return (
    <Page>
      <View style={s.totals}>
        <View style={s.grow}><Text style={s.big}>{inMonth}</Text><Text style={s.soft}>{inMonth === 1 ? 'day' : 'days'} in {monthName(month)}</Text></View>
        <View style={s.grow}><Text style={s.big}>{inYear}</Text><Text style={s.soft}>{inYear === 1 ? 'day' : 'days'} in {year}</Text></View>
      </View>
      {failed ? <Alert>{"That day couldn't be saved. Please try again."}</Alert> : null}
      <Card>
        <View style={s.top}>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={s.title}>{monthName(month)}</Text>
          <Arrow icon="chevron-left" label="Month before" disabled={month <= earliest} onPress={() => setBack(back + 1)} />
          <Arrow icon="chevron-right" label="Month after" disabled={back === 0} onPress={() => setBack(back - 1)} />
        </View>
        <View>
          <View style={s.row}>{weekDays(weekStart(today)).map((d) => <Text key={d} aria-hidden importantForAccessibility="no" style={s.name}>{weekday(d).slice(0, 3)}</Text>)}</View>
          {monthRows(month).map((row, i) => (
            <View key={i} style={s.row}>
              {row.map((d, j) => {
                if (!d) return <View key={j} style={s.cell} />;
                const went = !!log[d], future = d > today;
                return (
                  <Press key={d} sink={0.88} disabled={future} accessibilityRole="checkbox" aria-checked={went} accessibilityLabel={`${weekday(d)}, ${shortDate(d)}, gym`} onPress={() => flip(d)} style={s.cell}>
                    <View style={[s.day, d === today && s.today, went && s.went]}>
                      <Text maxFontSizeMultiplier={1.3} style={[s.number, future && s.future, went && s.numberWent]}>{Number(d.slice(8))}</Text>
                    </View>
                  </Press>
                );
              })}
            </View>
          ))}
        </View>
        <Text style={s.soft}>Tap a day to add or remove a gym visit.</Text>
      </Card>
      <Card title={`Gym days in ${year}`}><YearDots log={log} year={year} today={today} /></Card>
      {canPinWidget ? <Button kind="plain" icon="widgets-outline" onPress={() => router.push('/widget')}>Home screen widget</Button> : null}
    </Page>
  );
}

function Arrow({ icon, label, disabled, onPress }: { icon: 'chevron-left' | 'chevron-right'; label: string; disabled: boolean; onPress: () => void }) {
  const { c, s } = useStyles();
  return (
    <Press sink={0.88} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[s.arrow, disabled && s.off]}>
      <Icon name={icon} size={26} color={c.accentText} />
    </Press>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  totals: { flexDirection: 'row', gap: 12 },
  grow: { flex: 1 },
  big: { ...f.bold, fontSize: 48, lineHeight: 56, letterSpacing: -1.5, color: c.ink },
  soft: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft },
  top: { flexDirection: 'row', alignItems: 'center', marginVertical: -6, marginRight: -10 },
  title: { ...f.semi, flex: 1, fontSize: 18, letterSpacing: -0.3, color: c.ink },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.35 },
  row: { flexDirection: 'row' },
  name: { ...f.regular, flex: 1, textAlign: 'center', fontSize: 13, color: c.soft },
  cell: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 1.5, borderColor: c.accent },
  went: { backgroundColor: c.accent },
  number: { ...f.regular, fontSize: 16, color: c.ink },
  future: { color: c.soft, opacity: 0.6 },
  numberWent: { ...f.semi, color: c.onAccent },
}));
