import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Press } from './motion';
import { f, themed } from './theme';
import { Icon, type IconName } from './ui';

const ITEMS: { label: string; icon: IconName; onIcon?: IconName; tab?: string; path: '/' | '/history' | '/gym' | '/scan' | '/profile' }[] = [
  { label: 'Today', icon: 'home-outline', onIcon: 'home', tab: 'index', path: '/' },
  { label: 'Gym', icon: 'dumbbell', tab: 'gym', path: '/gym' },
  { label: 'Scan', icon: 'camera-outline', path: '/scan' },
  { label: 'History', icon: 'chart-box-outline', onIcon: 'chart-box', tab: 'history', path: '/history' },
  { label: 'Profile', icon: 'account-outline', onIcon: 'account', tab: 'profile', path: '/profile' },
];

export function TabBar({ current }: { current: string }) {
  const { c, s } = useStyles();
  const inset = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingBottom: inset.bottom + 6 }]}>
      {ITEMS.map((x) => {
        const on = x.tab === current, scan = x.path === '/scan';
        return (
          <Press key={x.path} sink={0.9} accessibilityRole={x.tab ? 'tab' : 'button'} accessibilityLabel={scan ? 'Scan a meal' : x.label} aria-selected={x.tab ? on : undefined}
            onPress={() => (x.tab ? router.navigate(x.path) : router.push(x.path))} style={s.item}>
            {scan ? <View style={s.scan}><Icon name={x.icon} size={26} color={c.onAccent} /></View> : (
              <>
                <Icon name={on && x.onIcon ? x.onIcon : x.icon} size={26} color={on ? c.accentText : c.soft} />
                <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={[s.label, on && s.labelOn]}>{x.label}</Text>
              </>
            )}
          </Press>
        );
      })}
    </View>
  );
}
const useStyles = themed((c) => StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: c.ground, paddingTop: 6, paddingHorizontal: 6 },
  item: { flex: 1, height: 54, alignItems: 'center', justifyContent: 'center', gap: 2 },
  scan: { width: 50, height: 50, borderRadius: 25, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  label: { ...f.medium, fontSize: 12.5, color: c.soft },
  labelOn: { ...f.semi, color: c.accentText },
}));
