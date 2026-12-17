import { StyleSheet, Text, TextInput, View } from 'react-native';
import { formatNumber as show, nutritionFor, parseAmount, type Food } from './food';
import { Press, Shake } from './motion';
import { Nutrients } from './Nutrients';
import { f, themed } from './theme';
import { Card, Choice, Icon } from './ui';

/** The "how much did you have?" questions, shared by adding by hand and by scanning. */
export function AmountFields({ food, amount, unitLabel, error, tries, onAmount, onUnit, onDone }: {
  food: Food; amount: string; unitLabel: string; error: string; tries: number; onAmount: (t: string) => void; onUnit: (label: string) => void; onDone: () => void;
}) {
  const { c, s } = useStyles();
  const unit = food.units.find((u) => u.label === unitLabel) ?? food.units[0];
  const parsed = parseAmount(amount, unit);
  const now = 'amount' in parsed ? parsed.amount : 0;
  const info = nutritionFor(food, now, unit);
  const grams = unit.label === 'g', name = grams ? 'grams' : unit.label;
  const step = grams ? 10 : 0.5;
  const set = (n: number) => onAmount(n > 0 ? String(Math.round(n * 100) / 100) : '');

  return (
    <>
      <Card>
        {food.units.length > 1 ? (
          <Choice label="Measured in" value={unit.label} onChange={onUnit}
            options={food.units.map((u) => ({ value: u.label, label: u.label === 'g' ? 'grams' : u.label, detail: u.label === 'g' ? undefined : `about ${u.grams} g` }))} />
        ) : null}
        <View style={s.row}>
          <Step icon="minus" label={`${step} less`} disabled={now <= 0} onPress={() => set(now - step)} />
          <View style={s.middle}>
            <Shake on={error && tries} style={s.full}><TextInput accessibilityLabel={`Amount, ${name}`} value={amount} onChangeText={onAmount} onSubmitEditing={onDone} keyboardType="decimal-pad" maxLength={6}
              placeholder="0" placeholderTextColor={c.soft} selectTextOnFocus style={[s.amount, error ? s.bad : null]} /></Shake>
            <Text style={s.unit}>{name}</Text>
          </View>
          <Step icon="plus" label={`${step} more`} onPress={() => set(now + step)} />
        </View>
        {error ? <Text accessibilityRole="alert" style={s.error}>{error}</Text> : null}
        <View style={s.quick}>
          {(grams ? [50, 100, 150, 200] : [0.5, 1, 2, 3]).map((n) => (
            <Press key={n} accessibilityRole="button" accessibilityLabel={`${n} ${name}`} onPress={() => set(n)} style={[s.chip, now === n && s.chipOn]}>
              <Text style={[s.chipText, now === n && s.chipTextOn]}>{n === 0.5 ? '½' : n}{grams ? ' g' : ''}</Text>
            </Press>
          ))}
        </View>
      </Card>
      <Card>
        <View style={s.total}><Text style={s.kcal}>{show(info.kcal)}</Text><Text style={s.unit}>calories</Text></View>
        <Nutrients of={info} />
      </Card>
    </>
  );
}

function Step({ icon, label, disabled, onPress }: { icon: 'plus' | 'minus'; label: string; disabled?: boolean; onPress: () => void }) {
  const { c, s } = useStyles();
  return (
    <Press sink={0.9} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={[s.step, disabled && s.faded]}>
      <Icon name={icon} size={28} color={c.accentText} />
    </Press>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  middle: { flex: 1, alignItems: 'center' },
  full: { width: '100%' },
  amount: { ...f.semi, width: '100%', minWidth: 0, height: 68, padding: 0, textAlign: 'center', fontSize: 42, letterSpacing: -1, color: c.ink, borderRadius: 12, borderWidth: 1, borderColor: c.line },
  bad: { borderColor: c.error, borderWidth: 2 },
  unit: { ...f.medium, fontSize: 16, color: c.soft, marginTop: 4 },
  step: { width: 60, height: 60, borderRadius: 30, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  faded: { opacity: 0.45 },
  error: { ...f.medium, color: c.error, fontSize: 15, textAlign: 'center' },
  quick: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, minHeight: 46, borderRadius: 14, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  chipOn: { borderColor: c.accent, backgroundColor: c.accentSoft },
  chipText: { ...f.semi, fontSize: 16, color: c.ink },
  chipTextOn: { color: c.accentText },
  total: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  kcal: { ...f.semi, fontSize: 36, lineHeight: 42, letterSpacing: -1, color: c.ink },
}));
