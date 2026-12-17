import { StyleSheet, Text, View } from 'react-native';
import { shortDate, weekday } from './history';
import { Press } from './motion';
import { f, themed } from './theme';
import { Icon } from './ui';

export type TickDay = { date: string; done: boolean; today: boolean; future: boolean; says: string; off?: boolean };

/** One week as seven round ticks, Monday first. `says` is what a screen reader hears after the date. */
export function WeekTicks({ days, onPress }: { days: TickDay[]; onPress: (date: string) => void }) {
  const { c, s } = useStyles();
  return (
    <View style={s.row}>
      {days.map((d) => (
        <Press key={d.date} sink={0.88} accessibilityRole="button" disabled={d.future || d.off} onPress={() => onPress(d.date)} style={s.cell}
          accessibilityLabel={`${d.today ? 'Today' : weekday(d.date)}, ${shortDate(d.date)}, ${d.future ? 'not here yet' : d.says}`}>
          <Text maxFontSizeMultiplier={1.2} style={[s.name, d.today && s.nameToday]}>{weekday(d.date).slice(0, 3)}</Text>
          <View style={[s.day, d.future && s.future, d.today && s.today, d.done && s.done]}>
            {d.done ? <Icon name="check-bold" size={20} color={c.onAccent} /> : <Text maxFontSizeMultiplier={1.2} style={[s.number, d.today && s.nameToday]}>{Number(d.date.slice(8))}</Text>}
          </View>
        </Press>
      ))}
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 4 },
  name: { ...f.medium, fontSize: 12.5, color: c.soft },
  nameToday: { ...f.bold, color: c.ink },
  day: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.raised },
  future: { backgroundColor: 'transparent' },
  today: { borderWidth: 2, borderColor: c.accent },
  done: { backgroundColor: c.accent },
  number: { ...f.medium, fontSize: 15, color: c.soft },
}));
