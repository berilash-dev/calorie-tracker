import { StyleSheet, Text } from 'react-native';
import { Press } from './motion';
import { f, themed } from './theme';
import { Icon } from './ui';

/** One line that opens more: a name, what it is set to now, and an arrow. */
export function ListRow({ label, value, first, onPress }: { label: string; value?: string; first?: boolean; onPress: () => void }) {
  const { c, s } = useStyles();
  return (
    <Press sink={0.98} accessibilityRole="button" onPress={onPress} style={[s.row, first && s.first]}>
      <Text style={s.label}>{label}</Text>
      {value ? <Text style={s.value}>{value}</Text> : null}
      <Icon name="chevron-right" color={c.soft} />
    </Press>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 62, paddingVertical: 10, borderTopWidth: 1, borderColor: c.line },
  first: { borderTopWidth: 0 },
  label: { ...f.semi, flex: 1, fontSize: 17, color: c.ink },
  value: { ...f.regular, fontSize: 16, color: c.soft, flexShrink: 1, textAlign: 'right' },
}));
