import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { GymLog } from './gym';
import { gymDays } from './gym';
import { MONTHS } from './history';
import { f, themed } from './theme';

const STEP = 10, R = 3.6;

/** A year as dots: one row for each month, one dot for each day, filled for gym days. */
export function YearDots({ log, year, today }: { log: GymLog; year: string; today: string }) {
  const { c, s } = useStyles();
  return (
    <View style={s.months}>
      {MONTHS.map((name, i) => {
        const month = `${year}-${String(i + 1).padStart(2, '0')}`, n = gymDays(log, month);
        const days = new Date(Number(year), i + 1, 0).getDate();
        return (
          <View key={name} accessible accessibilityLabel={`${name}, ${n} gym ${n === 1 ? 'day' : 'days'}`} style={s.row}>
            <Text maxFontSizeMultiplier={1.1} style={s.name}>{name}</Text>
            <View style={s.dots}>
              <Svg width="100%" height="100%" viewBox={`0 0 ${31 * STEP} ${STEP}`}>
                {Array.from({ length: days }, (_, d) => {
                  const date = `${month}-${String(d + 1).padStart(2, '0')}`;
                  return <Circle key={d} cx={d * STEP + STEP / 2} cy={STEP / 2} r={R} fill={log[date] ? c.accent : c.dot} opacity={date > today ? 0.4 : 1} />;
                })}
              </Svg>
            </View>
            <Text maxFontSizeMultiplier={1.1} style={s.count}>{n || ''}</Text>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  months: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { ...f.medium, width: 30, fontSize: 13, lineHeight: 18, color: c.soft },
  dots: { flex: 1, aspectRatio: 31 },
  count: { ...f.semi, width: 20, textAlign: 'right', fontSize: 13, lineHeight: 18, color: c.ink },
}));
