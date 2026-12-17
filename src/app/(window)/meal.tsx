import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { formatNumber as show, MEALS, total } from '@/food';
import { FoodRows } from '@/Meals';
import { Page } from '@/Page';
import { useStore } from '@/store';
import { card, f, heading, themed } from '@/theme';
import { Button } from '@/ui';

/** What was eaten at one of today's meals. */
export default function MealPage() {
  const { s } = useStyles();
  const { day } = useStore();
  const params = useLocalSearchParams<{ meal?: string }>();
  const meal = MEALS.find((m) => m.value === params.meal) ?? MEALS[0];
  const foods = day.entries.filter((e) => e.meal === meal.value);
  return (
    <Page>
      <View>
        <Text accessibilityRole="header" style={s.title}>{meal.label}</Text>
        <Text style={s.soft}>{foods.length ? `${show(total(foods).kcal)} calories` : 'Nothing added yet'}</Text>
      </View>
      {foods.length ? <View style={s.list}><FoodRows foods={foods} onOpen={(e) => router.push({ pathname: '/amount', params: { entry: e.id } })} /></View> : null}
      <Button icon="plus" onPress={() => router.push({ pathname: '/add', params: { meal: meal.value } })}>Add food</Button>
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  title: heading(c),
  soft: { ...f.medium, fontSize: 17, lineHeight: 24, color: c.soft },
  list: { ...card(c), paddingVertical: 6 },
}));
