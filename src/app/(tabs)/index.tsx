import { router } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { calculatePlan } from '@/calories';
import { formatNumber as show, MEALS, total } from '@/food';
import { shortDate, weekday } from '@/history';
import { Press, useGlide } from '@/motion';
import { TabPage } from '@/Page';
import { Ring } from '@/Ring';
import { useStore } from '@/store';
import { f, themed } from '@/theme';
import { Icon, MEAL_ICON } from '@/ui';

/** Only the calories left and the four meals. Tapping any of them opens the rest. */
export default function Today() {
  const { c, s } = useStyles();
  const { date, day, profile, active } = useStore();
  const size = Math.min(useWindowDimensions().width - 84, 300);
  const eaten = total(day.entries).kcal;
  const target = profile ? calculatePlan(profile, active).target : 0;
  const left = target - Math.round(eaten);
  const counting = useGlide(left);
  if (!profile) return null;

  return (
    <TabPage title="Today" detail={`${weekday(date)}, ${shortDate(date)}`} spread>
      <Press sink={0.97} accessibilityRole="button" accessibilityHint="Opens today in detail" onPress={() => router.push({ pathname: '/day', params: { date } })} style={s.dial}>
        <Ring part={eaten / target} size={size} width={20}>
          <Text maxFontSizeMultiplier={1.1} style={s.big}>{show(Math.abs(counting))}</Text>
          <Text maxFontSizeMultiplier={1.1} style={s.left}>{left >= 0 ? 'calories left' : 'calories over'}</Text>
        </Ring>
        <View style={s.more}><Text style={s.of}>{show(eaten)} eaten of {show(target)}</Text><Icon name="chevron-right" size={20} color={c.soft} /></View>
      </Press>
      <View style={s.meals}>
        {MEALS.map((m) => {
          const foods = day.entries.filter((e) => e.meal === m.value), some = foods.length > 0;
          const kcal = show(total(foods).kcal);
          return (
            <Press key={m.value} sink={0.9} accessibilityRole="button" accessibilityLabel={some ? `${m.label}, ${kcal} calories` : `Add food to ${m.label.toLowerCase()}`} style={s.meal}
              onPress={() => router.push({ pathname: some ? '/meal' : '/add', params: { meal: m.value } })}>
              <View style={[s.round, some && s.roundOn]}><Icon name={some ? MEAL_ICON[m.value] : 'plus'} size={28} color={some ? c.onAccent : c.soft} /></View>
              <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={s.name}>{m.label}</Text>
              <Text maxFontSizeMultiplier={1.2} style={s.kcal}>{some ? kcal : 'Add'}</Text>
            </Press>
          );
        })}
      </View>
    </TabPage>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  dial: { alignItems: 'center', gap: 18 },
  big: { ...f.bold, fontSize: 72, lineHeight: 80, letterSpacing: -3, color: c.ink },
  left: { ...f.medium, fontSize: 17, color: c.soft },
  more: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 12 },
  of: { ...f.medium, fontSize: 16, color: c.soft },
  meals: { flexDirection: 'row' },
  meal: { flex: 1, alignItems: 'center' },
  round: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: c.raised, marginBottom: 10 },
  roundOn: { backgroundColor: c.accent },
  name: { ...f.semi, fontSize: 14, lineHeight: 20, color: c.ink },
  kcal: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft },
}));
