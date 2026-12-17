import { StyleSheet, Text, View } from 'react-native';
import { formatNumber as show, type Nutrition } from './food';
import { Grow } from './motion';
import { f, themed } from './theme';

/** Grams of each nutrient, with a bar for its share of the calories. */
export function Nutrients({ of }: { of: Nutrition }) {
  const { s } = useStyles();
  const parts = [
    { name: 'Protein', grams: of.protein, kcal: of.protein * 4 },
    { name: 'Carbs', grams: of.carbs, kcal: of.carbs * 4 },
    { name: 'Fat', grams: of.fat, kcal: of.fat * 9 },
  ];
  const all = parts.reduce((n, p) => n + p.kcal, 0);
  return (
    <View style={s.row}>
      {parts.map((p) => (
        <View key={p.name} style={s.part}>
          <Text style={s.name}>{p.name}</Text>
          <Text style={s.grams}>{show(p.grams)}<Text style={s.g}> g</Text></Text>
          <View style={s.track}><Grow across part={all ? p.kcal / all : 0} style={s.fill} /></View>
        </View>
      ))}
    </View>
  );
}
const useStyles = themed((c) => StyleSheet.create({
  row: { flexDirection: 'row', gap: 16 },
  part: { flex: 1, gap: 2 },
  name: { ...f.medium, fontSize: 14, color: c.soft },
  g: { ...f.medium, fontSize: 15, letterSpacing: 0, color: c.soft },
  grams: { ...f.semi, fontSize: 22, lineHeight: 28, letterSpacing: -0.3, color: c.ink },
  track: { height: 4, borderRadius: 2, backgroundColor: c.raised, overflow: 'hidden', marginTop: 5 },
  fill: { height: 4, borderRadius: 2, backgroundColor: c.accent },
}));
