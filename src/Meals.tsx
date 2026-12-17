import { StyleSheet, Text, View } from 'react-native';
import { entryNutrition, formatNumber as show, MEALS, total, type Entry, type Meal } from './food';
import { Press } from './motion';
import { card, f, themed } from './theme';
import { Icon } from './ui';

/** A day's meals in one list. Without `onAdd` and `onOpen` it's only for reading, and empty meals are left out. */
export function Meals({ entries, onAdd, onOpen }: { entries: Entry[]; onAdd?: (m: Meal) => void; onOpen?: (e: Entry) => void }) {
  const { c, s } = useStyles();
  const meals = MEALS.map((m) => ({ ...m, foods: entries.filter((e) => e.meal === m.value) })).filter((m) => onAdd || m.foods.length);
  return (
    <View style={s.card}>
      {meals.map((m, i) => (
        <View key={m.value} style={[s.meal, i > 0 && s.next]}>
          <View style={s.top}>
            <Text accessibilityRole="header" style={s.title}>{m.label}</Text>
            {m.foods.length ? <Text style={s.sum}>{show(total(m.foods).kcal)}<Text style={s.soft}> calories</Text></Text> : null}
            {onAdd ? (
              <Press sink={0.88} accessibilityRole="button" accessibilityLabel={`Add food to ${m.label.toLowerCase()}`} onPress={() => onAdd(m.value)} style={s.add}>
                <Icon name="plus" size={24} color={c.accentText} />
              </Press>
            ) : null}
          </View>
          <FoodRows foods={m.foods} onOpen={onOpen} />
        </View>
      ))}
    </View>
  );
}

/** Foods with their amounts. Without `onOpen` they are only for reading. */
export function FoodRows({ foods, onOpen }: { foods: Entry[]; onOpen?: (e: Entry) => void }) {
  const { c, s } = useStyles();
  return (
    <>
      {foods.map((e) => (
        <Press sink={0.98} key={e.id} accessibilityRole={onOpen ? 'button' : undefined} accessibilityHint={onOpen ? 'Change or delete' : undefined} disabled={!onOpen}
          onPress={() => onOpen?.(e)} style={s.entry}>
          <View style={s.grow}>
            <Text style={s.food}>{e.food.name}</Text>
            <Text style={s.soft}>{e.amount} {e.unit.label}</Text>
          </View>
          <Text style={s.food}>{show(entryNutrition(e).kcal)}</Text>
          {onOpen ? <Icon name="chevron-right" size={20} color={c.soft} /> : null}
        </Press>
      ))}
    </>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  card: { ...card(c), paddingVertical: 0 },
  meal: { paddingVertical: 8 },
  next: { borderTopWidth: 1, borderColor: c.line },
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  title: { ...f.semi, flex: 1, fontSize: 17, color: c.ink },
  sum: { ...f.semi, fontSize: 16, color: c.ink },
  soft: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft },
  add: { width: 48, height: 48, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 52, paddingVertical: 4 },
  grow: { flex: 1 },
  food: { ...f.regular, fontSize: 16, lineHeight: 22, color: c.ink },
}));
