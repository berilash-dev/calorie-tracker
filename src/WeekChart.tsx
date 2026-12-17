import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatNumber as show } from './food';
import { weekday, type DayResult } from './history';
import { Grow } from './motion';
import { f, themed } from './theme';

const HEIGHT = 160;

/** Calories eaten each day, against that day's maintenance calories. */
export function WeekChart({ days, maintenance, onOpen }: { days: DayResult[]; maintenance: number; onOpen: (d: DayResult) => void }) {
  const { s } = useStyles();
  // Days without a log have no saved maintenance, so the line carries on from the nearest day before.
  const first = days.find((d) => d.maintenance !== null)?.maintenance ?? maintenance;
  const lines = days.map((_, i) => days.slice(0, i + 1).findLast((d) => d.maintenance !== null)?.maintenance ?? first);
  const top = Math.max(...lines, ...days.map((d) => d.eaten)) * 1.08;
  const y = (kcal: number) => (kcal / top) * HEIGHT;

  return (
    <View style={s.chart}>
      <View style={s.keys}>
        <View style={s.key}><View style={s.keyBar} /><Text style={s.keyText}>Eaten</Text></View>
        <View style={s.key}><View style={s.keyLine} /><Text style={s.keyText}>Maintenance</Text></View>
      </View>
      <View style={s.plot}>
        {days.map((d, i) => {
          const name = weekday(d.date), hasFood = d.eaten > 0;
          return (
            <Pressable key={d.date} disabled={!hasFood} onPress={() => onOpen(d)} accessibilityRole="button" style={s.column}
              accessibilityLabel={hasFood ? `${name}, ${show(d.eaten)} calories eaten` : `${name}, nothing logged`}>
              <View style={s.area}>
                {hasFood ? <Grow part={Math.max(0.02, d.eaten / top)} style={[s.bar, d.state === 'today' && s.today]} /> : null}
                <View style={[s.line, { bottom: y(lines[i]) - 2 }]} />
              </View>
              <Text style={[s.day, d.state === 'today' && s.dayToday]}>{name.slice(0, 3)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  chart: { gap: 14 },
  keys: { flexDirection: 'row', gap: 20 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  keyBar: { width: 12, height: 12, borderRadius: 3, backgroundColor: c.accent },
  keyLine: { width: 18, height: 2, backgroundColor: c.ink },
  keyText: { ...f.medium, fontSize: 14, color: c.soft },
  plot: { flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', gap: 6 },
  area: { height: HEIGHT, width: '100%', alignItems: 'center', justifyContent: 'flex-end', borderBottomWidth: 1, borderColor: c.line },
  bar: { width: 22, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: c.accent },
  today: { backgroundColor: c.accentSoft, borderWidth: 1.5, borderBottomWidth: 0, borderColor: c.accent },
  // The edges keep the line visible where it crosses a bar.
  line: { position: 'absolute', left: 0, right: 0, height: 4, backgroundColor: c.ink, borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.tile },
  day: { ...f.medium, fontSize: 14, color: c.soft },
  dayToday: { ...f.bold, color: c.ink },
}));
