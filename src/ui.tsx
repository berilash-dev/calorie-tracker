import Icons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Animated, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { MEALS, type Meal } from './food';
import { Press, Shake, useSpring } from './motion';
import { card, f, themed } from './theme';

export type IconName = ComponentProps<typeof Icons>['name'];
export const Icon = ({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) => {
  const { c } = useStyles();
  return <Icons name={name} size={size} color={color ?? c.ink} aria-hidden importantForAccessibility="no" />;
};

export const MEAL_ICON: Record<Meal, IconName> = { breakfast: 'coffee', lunch: 'rice', dinner: 'pot-steam', snack: 'food-apple' };

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  const { s } = useStyles();
  return (
    <View style={s.card}>
      {title ? <Text accessibilityRole="header" style={s.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

/** Give `shake` a new value each time the person tries again, so a box that is still wrong shakes again. */
export function Field({ label, error, shake, unit, ...input }: TextInputProps & { label: string; error?: string; shake?: unknown; unit?: string }) {
  const { c, s } = useStyles();
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <Shake on={error && shake} style={[s.inputBox, error ? s.bad : null]}>
        <TextInput accessibilityLabel={unit ? `${label} in ${unit}` : label} placeholderTextColor={c.soft} style={s.input} {...input} />
        {unit ? <Text style={s.unit}>{unit}</Text> : null}
      </Shake>
      {error ? <Text accessibilityRole="alert" style={s.error}>{error}</Text> : null}
    </View>
  );
}

type Option<T> = { value: T; label: string; detail?: string; icon?: IconName };

/** Pick one. `stacked` shows a list, for options that need explaining. */
export function Choice<T extends string>({ label, options, value, onChange, stacked }: {
  label: string; options: Option<T>[]; value: T; onChange: (v: T) => void; stacked?: boolean;
}) {
  const { c, s } = useStyles();
  const [width, setWidth] = useState(0);
  const each = (width - 6) / options.length;
  const at = useSpring(Math.max(0, options.findIndex((o) => o.value === value)));
  return (
    <View style={s.group}>
      <Text style={s.label}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={stacked ? s.stack : s.segments} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {!stacked && width ? <Animated.View style={[s.thumb, { width: each, transform: [{ translateX: Animated.multiply(at, each) }] }]} /> : null}
        {options.map((o) => {
          const on = o.value === value;
          return stacked ? (
            <Press key={o.value} sink={0.98} accessibilityRole="radio" aria-checked={on} onPress={() => onChange(o.value)} style={[s.option, on && s.optionOn]}>
              {o.icon ? <Icon name={o.icon} color={on ? c.accentText : c.soft} size={24} /> : null}
              <View style={s.grow}>
                <Text style={s.optionText}>{o.label}</Text>
                {o.detail ? <Text style={s.detail}>{o.detail}</Text> : null}
              </View>
              <Icon name={on ? 'check-circle' : 'circle-outline'} color={on ? c.accentText : c.soft} />
            </Press>
          ) : (
            <Press key={o.value} accessibilityRole="radio" aria-checked={on} onPress={() => onChange(o.value)} style={s.segment}>
              {o.icon ? <Icon name={o.icon} color={on ? c.ink : c.soft} /> : null}
              <Text style={[s.segmentText, on && s.onText]}>{o.label}</Text>
              {o.detail ? <Text style={s.segmentDetail}>{o.detail}</Text> : null}
            </Press>
          );
        })}
      </View>
    </View>
  );
}

export const MealChoice = ({ value, onChange }: { value: Meal; onChange: (m: Meal) => void }) =>
  <Choice label="Meal" value={value} onChange={onChange} options={MEALS.map((m) => ({ ...m, icon: MEAL_ICON[m.value] }))} />;

export function Button({ children, onPress, disabled, icon, kind = 'main' }: {
  children: ReactNode; onPress: () => void; disabled?: boolean; icon?: IconName; kind?: 'main' | 'second' | 'plain' | 'danger';
}) {
  const { c, s } = useStyles();
  const small = kind === 'plain';
  const color = kind === 'main' ? c.onAccent : kind === 'danger' ? c.error : c.accentText;
  return (
    <Press accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={[s.button, kind === 'main' && s.main, kind === 'second' && s.second, small && s.smallButton, disabled && s.off]}>
      {icon ? <Icon name={icon} color={color} size={small ? 19 : 22} /> : null}
      <Text style={[s.buttonText, small && s.smallText, { color }]}>{children}</Text>
    </Press>
  );
}

export const Alert = ({ children }: { children: ReactNode }) => {
  const { c, s } = useStyles();
  return (
  <View style={s.alert}><Icon name="alert-circle-outline" color={c.error} /><Text accessibilityRole="alert" style={s.alertText}>{children}</Text></View>
);
};

const useStyles = themed((c) => StyleSheet.create({
  card: { ...card(c), gap: 16 },
  cardTitle: { ...f.semi, fontSize: 18, letterSpacing: -0.3, color: c.ink },
  field: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', minWidth: 0, gap: 8 },
  group: { gap: 8 },
  label: { ...f.semi, fontSize: 15, color: c.ink },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: c.line, borderRadius: 12, backgroundColor: c.tile },
  input: { ...f.medium, flex: 1, minHeight: 52, minWidth: 0, paddingHorizontal: 14, fontSize: 17, color: c.ink },
  unit: { ...f.medium, fontSize: 16, color: c.soft, paddingRight: 14 },
  bad: { borderColor: c.error, borderWidth: 2 },
  error: { ...f.medium, color: c.error, fontSize: 14 },
  stack: { gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, borderWidth: 1.5, borderColor: c.line, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  optionOn: { borderColor: c.accentText, backgroundColor: c.accentSoft },
  optionText: { ...f.semi, fontSize: 16, color: c.ink },
  detail: { ...f.regular, fontSize: 14, color: c.soft, marginTop: 1 },
  segments: { flexDirection: 'row', backgroundColor: c.raised, borderRadius: 15, padding: 3 },
  segment: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 12, paddingHorizontal: 4, paddingVertical: 8 },
  thumb: { position: 'absolute', top: 3, bottom: 3, left: 3, borderRadius: 12, backgroundColor: c.thumb, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' },
  segmentText: { ...f.semi, fontSize: 14, color: c.soft, textAlign: 'center' },
  segmentDetail: { ...f.regular, fontSize: 13, color: c.soft, textAlign: 'center' },
  onText: { color: c.ink },
  button: { flexDirection: 'row', gap: 10, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  main: { minHeight: 54, backgroundColor: c.accent },
  second: { minHeight: 54, backgroundColor: c.tile, borderWidth: 1, borderColor: c.line },
  off: { opacity: 0.5 },
  buttonText: { ...f.semi, fontSize: 17, textAlign: 'center', flexShrink: 1 },
  smallText: { fontSize: 15 },
  smallButton: { gap: 6, paddingHorizontal: 10 },
  alert: { flexDirection: 'row', gap: 10, backgroundColor: c.errorSoft, borderRadius: 14, padding: 14 },
  alertText: { ...f.medium, flex: 1, fontSize: 15, lineHeight: 21, color: c.ink },
  grow: { flex: 1 },
}));
