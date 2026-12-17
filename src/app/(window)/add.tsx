import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { searchFoods, type Food } from '@/food';
import { FOODS } from '@/foods';
import { Press } from '@/motion';
import { useStore } from '@/store';
import { f as font, themed } from '@/theme';
import { Button, Icon } from '@/ui';

const per = (f: Food) => {
  const u = f.units[0];
  return u.label === 'g' ? `${Math.round(f.per100.kcal)} calories per 100 g` : `${Math.round((f.per100.kcal * u.grams) / 100)} calories per ${u.label}`;
};

export default function Add() {
  const { c, s } = useStyles();
  const { meal } = useLocalSearchParams<{ meal?: string }>();
  const { myFoods } = useStore();
  const [text, setText] = useState('');
  const inset = useSafeAreaInsets();
  const found = useMemo(() => searchFoods([...myFoods, ...FOODS], text), [myFoods, text]);

  return (
    <View style={s.page}>
      <View style={s.search}>
        <Icon name="magnify" color={c.soft} size={24} />
        <TextInput accessibilityLabel="Search foods" value={text} onChangeText={setText} autoCorrect={false} placeholder="Search foods, such as rice" placeholderTextColor={c.soft} style={s.input} />
        {text ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setText('')} style={s.clear}><Icon name="close" color={c.soft} /></Pressable> : null}
      </View>
      <FlatList data={found} keyExtractor={(x) => x.id} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: inset.bottom + 24 }}
        ListHeaderComponent={
          <View style={s.create}>
            {found.length ? null : <Text style={s.empty}>No match. You can create this food instead.</Text>}
            <Button kind="second" icon="plus" onPress={() => router.push({ pathname: '/new-food', params: { meal, name: text.trim() } })}>Create my own food</Button>
          </View>
        }
        renderItem={({ item, index }) => (
          <Press sink={0.98} accessibilityRole="button" onPress={() => router.push({ pathname: '/amount', params: { food: item.id, meal } })}
            style={[s.item, index === 0 && s.first, index === found.length - 1 && s.last]}>
            <View style={s.grow}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.soft}>{per(item)}</Text>
            </View>
            {item.mine ? <Text style={s.mine}>My food</Text> : null}
            <Icon name="plus" color={c.accentText} />
          </Press>
        )} />
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.ground, width: '100%', maxWidth: 560, alignSelf: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, margin: 20, marginTop: 8, marginBottom: 14, paddingLeft: 16, borderRadius: 14, backgroundColor: c.tile, borderWidth: 1, borderColor: c.line },
  input: { ...font.medium, flex: 1, minWidth: 0, minHeight: 54, fontSize: 17, color: c.ink },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  create: { gap: 12, paddingBottom: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, backgroundColor: c.tile, paddingHorizontal: 18, paddingVertical: 12, borderTopWidth: 1, borderColor: c.line },
  first: { borderTopWidth: 0, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  last: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  grow: { flex: 1 },
  name: { ...font.semi, fontSize: 16, color: c.ink },
  soft: { ...font.regular, fontSize: 14, lineHeight: 20, color: c.soft },
  mine: { ...font.semi, fontSize: 13, color: c.accentText, backgroundColor: c.raised, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
  empty: { ...font.medium, fontSize: 16, color: c.soft },
}));
