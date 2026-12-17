import { StyleSheet, Text, View } from 'react-native';
import { calculatePlan } from '@/calories';
import { formatNumber as show } from '@/food';
import { Page } from '@/Page';
import { useStore } from '@/store';
import { f, heading, themed } from '@/theme';
import { Card } from '@/ui';

const GOAL = { lose: 'Target to lose weight', maintain: 'Target to stay the same', gain: 'Target to gain weight' };

/** Where the person's daily numbers come from. */
export default function PlanPage() {
  const { s } = useStyles();
  const { profile, active } = useStore();
  if (!profile) return null;
  const p = calculatePlan(profile, active), diff = p.target - p.maintenance;
  return (
    <Page>
      <Text accessibilityRole="header" style={s.title}>Your daily plan</Text>
      <Card>
        <Row label={GOAL[profile.goal]} value={show(p.target)} strong />
        {diff ? <Row label={diff < 0 ? 'Daily deficit' : 'Daily surplus'} value={show(Math.abs(diff))} /> : null}
        <Row label={active === null ? 'Maintenance' : 'Maintenance so far today'} value={show(p.maintenance)} />
        <Row label="Used by your body at rest" value={show(p.resting)} />
      </Card>
      <Text style={s.small}>{"This is an estimate from the Mifflin-St Jeor formula, so your real number may be a little higher or lower. It isn't suitable during pregnancy or breastfeeding, or in place of medical advice."}</Text>
    </Page>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const { s } = useStyles();
  return <View style={s.row}><Text style={s.name}>{label}</Text><Text style={[s.value, strong && s.target]}>{value}</Text></View>;
}

const useStyles = themed((c) => StyleSheet.create({
  title: heading(c),
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { ...f.regular, flex: 1, fontSize: 16, lineHeight: 22, color: c.soft },
  value: { ...f.medium, fontSize: 16, color: c.ink },
  target: { ...f.bold, fontSize: 22, color: c.accentText },
  small: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft },
}));
