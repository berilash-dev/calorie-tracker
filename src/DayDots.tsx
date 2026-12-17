import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { addDays, dayResult, shortDate, weekday, weekDays, weekStart, type DayResult } from './history';
import { Press } from './motion';
import { loadDay } from './storage';
import { useStore } from './store';
import { f, themed } from './theme';

/** The last few weeks, up to the end of this one. Null until loaded, or if they can't be read. */
export function useRecentDays(weeks: number): DayResult[] | null {
  const { date: today, day, revised } = useStore();
  const [past, setPast] = useState<{ today: string; days: DayResult[] } | null>(null);
  useEffect(() => {
    let current = true;
    const start = addDays(weekStart(today), -7 * (weeks - 1));
    const keys = Array.from({ length: weeks }, (_, i) => weekDays(addDays(start, 7 * i))).flat();
    Promise.all(keys.map(loadDay))
      .then((days) => { if (current) setPast({ today, days: days.map((d, i) => dayResult(keys[i], d, today)) }); })
      .catch(() => { if (current) setPast(null); });
    return () => { current = false; };
  }, [today, weeks, revised]);
  if (past?.today !== today) return null;
  return past.days.map((d) => (d.date === today ? dayResult(today, day, today) : d));
}

/** Rows of seven days, Monday first. A blue dot means food was logged; today is filled in. */
export function DayDots({ days, onOpen }: { days: DayResult[]; onOpen: (d: DayResult) => void }) {
  const { s } = useStyles();
  const rows = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  return (
    <View>
      <View style={s.row}>
        {rows[0].map((d) => <Text key={d.date} aria-hidden importantForAccessibility="no" style={s.name}>{weekday(d.date).slice(0, 3)}</Text>)}
      </View>
      {rows.map((row) => (
        <View key={row[0].date} style={s.row}>
          {row.map((d) => {
            const logged = d.eaten > 0 || d.state === 'logged', today = d.state === 'today';
            return (
              <Press sink={0.88} key={d.date} disabled={!logged || today} onPress={() => onOpen(d)} accessibilityRole="button" style={s.cell}
                accessibilityLabel={`${today ? 'Today' : weekday(d.date)}, ${shortDate(d.date)}, ${d.state === 'future' ? 'not here yet' : logged ? 'food logged' : 'nothing logged'}`}>
                <View style={[s.day, today && s.today]}><Text maxFontSizeMultiplier={1.3} style={[s.number, logged && s.numberOn, today && s.numberToday]}>{Number(d.date.slice(8))}</Text></View>
                <View style={[s.dot, logged && s.logged]} />
              </Press>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  row: { flexDirection: 'row' },
  name: { ...f.regular, flex: 1, textAlign: 'center', fontSize: 13, color: c.soft },
  cell: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 2 },
  day: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  today: { backgroundColor: c.accent },
  number: { ...f.regular, fontSize: 16, color: c.soft },
  numberOn: { ...f.semi, color: c.ink },
  numberToday: { ...f.semi, color: c.onAccent },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
  logged: { backgroundColor: c.accent },
}));
