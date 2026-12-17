import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { calculatePlan } from '@/calories';
import { formatNumber as show } from '@/food';
import { canReadActivity } from '@/health';
import { canPinWidget } from '@/homeWidget';
import { canGetAndroid, getAndroid } from '@/install';
import { ListRow } from '@/ListRow';
import { useGlide } from '@/motion';
import { TabPage } from '@/Page';
import { useStore } from '@/store';
import { card, f, themed, useLook } from '@/theme';

const LOOK = { light: 'Light', dark: 'Dark', system: 'Same as phone' };
const HEALTH = { off: 'Not connected', on: 'Connected', empty: 'No data yet', failed: 'Check it' };

/** The person's number, and a short list that opens everything else. */
export default function ProfileTab() {
  const { s } = useStyles();
  const { profile, active, health } = useStore();
  const { look } = useLook();
  const plan = profile ? calculatePlan(profile, active) : null;
  const counting = useGlide(plan?.maintenance ?? 0);
  if (!profile || !plan) return null;
  return (
    <TabPage title={profile.name || 'Profile'} spread>
      <View style={s.headline}>
        <Text maxFontSizeMultiplier={1.15} style={s.big}>{show(counting)}</Text>
        <Text style={s.under}>{active === null ? 'calories a day keep your weight the same' : 'calories used so far today'}</Text>
      </View>
      {plan.note ? (
        <Text style={s.note}>{plan.note === 'underweight'
          ? "Your weight is already below the usual healthy range for your height, so we haven't set a calorie cut. Please talk to a doctor before trying to lose weight."
          : `We've kept your target at a minimum of ${show(plan.target)} calories. Please talk to a doctor or dietitian before eating less than this.`}</Text>
      ) : null}
      <View style={s.list}>
        <ListRow first label="Daily plan" value={show(plan.target)} onPress={() => router.push('/plan')} />
        <ListRow label="My details" onPress={() => router.push('/edit-profile')} />
        {canReadActivity ? <ListRow label="Activity" value={HEALTH[health]} onPress={() => router.push('/activity')} /> : null}
        <ListRow label="Appearance" value={LOOK[look]} onPress={() => router.push('/appearance')} />
        {canPinWidget ? <ListRow label="Home screen widget" onPress={() => router.push('/widget')} /> : null}
        {canGetAndroid() ? <ListRow label="Get the Android app" onPress={getAndroid} /> : null}
      </View>
    </TabPage>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  headline: { alignItems: 'center' },
  big: { ...f.bold, color: c.ink, fontSize: 84, lineHeight: 92, letterSpacing: -3.5 },
  under: { ...f.medium, color: c.soft, fontSize: 17, lineHeight: 24, textAlign: 'center' },
  note: { ...f.medium, backgroundColor: c.raised, color: c.ink, padding: 14, borderRadius: 14, overflow: 'hidden', fontSize: 15, lineHeight: 22 },
  list: { ...card(c), paddingVertical: 0 },
}));
