import { router, useNavigation, usePathname } from 'expo-router';
import { useNavigationState } from 'expo-router/react-navigation';
import { Stack, useCardAnimation, type StackNavigationOptions, type StackNavigationProp } from 'expo-router/js-stack';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Press, useStill } from '@/motion';
import { useStore } from '@/store';
import { f, themed } from '@/theme';
import { Icon } from '@/ui';
import { Backdrop, GAP, LockProvider } from '@/Window';

const TOP = 84; // enough of the blurred page shows above the window
const SHORT = ['/plan', '/activity', '/appearance', '/widget']; // little on them, so they cover only the lower part of the screen
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
const TYPING = ['/edit-profile', '/new-food']; // a tap outside these would lose what was typed

/** Every feature opens in this window, over the blurred page it was opened from. Pages inside it push in from the right. */
export default function WindowLayout() {
  const { c, s } = useStyles();
  const inset = useSafeAreaInsets();
  const still = useStill();
  const path = usePathname();
  const navigation = useNavigation<StackNavigationProp<Record<string, undefined>>>();
  const { current, layouts } = useCardAnimation();
  const { profile } = useStore();
  const [first] = useState(!profile); // setting up for the first time: there is nothing behind, so it fills the screen
  const [short] = useState(SHORT.includes(path));
  const tall = useWindowDimensions().height;
  const [open, setOpen] = useState(true);
  const [locked, setLocked] = useState(false);

  useEffect(() => navigation.addListener('transitionStart', (e) => setOpen(!e.data.closing)), [navigation]);
  useEffect(() => { navigation.setOptions({ gestureEnabled: !locked && !still && !first }); }, [navigation, locked, still, first]);

  const close = () => { if (navigation.canGoBack()) navigation.goBack(); else router.replace('/'); };
  const push: StackNavigationOptions = still ? { animation: 'fade' } : { animation: 'slide_from_right', gestureEnabled: true, gestureResponseDistance: 80 };
  const rise = current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.height, 0], extrapolate: 'clamp' });

  const stack = (
    <Stack screenOptions={({ navigation: inner, route }) => ({
      ...push, headerStatusBarHeight: first ? undefined : 0, headerTitleAlign: 'center', headerTintColor: c.ink, headerTitleStyle: { ...f.semi, fontSize: 17, color: c.ink }, headerShadowVisible: false,
      headerStyle: { backgroundColor: c.ground }, cardStyle: { backgroundColor: c.ground },
      headerLeft: () => <Back page={route.key} onPress={() => inner.goBack()} />,
      headerRight: () => (first ? null : <Press sink={0.88} accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={s.button}><View style={s.close}><Icon name="close" size={18} color={c.soft} /></View></Press>),
    })}>
      <Stack.Screen name="edit-profile" options={{ title: first ? 'Profile' : 'Edit profile' }} />
      <Stack.Screen name="scan" options={{ title: 'Scan a meal' }} />
      <Stack.Screen name="add" options={{ title: 'Add food' }} />
      <Stack.Screen name="amount" options={{ title: 'How much?' }} />
      <Stack.Screen name="day" options={{ title: 'Details' }} />
      <Stack.Screen name="meal" options={{ title: 'Today' }} />
      <Stack.Screen name="week" options={{ title: 'Week' }} />
      <Stack.Screen name="weeks" options={{ title: 'History' }} />
      <Stack.Screen name="gym-progress" options={{ title: 'Gym progress' }} />
      <Stack.Screen name="plan" options={{ title: 'Profile' }} />
      <Stack.Screen name="activity" options={{ title: 'Profile' }} />
      <Stack.Screen name="appearance" options={{ title: 'Appearance' }} />
      <Stack.Screen name="widget" options={{ title: 'Widget' }} />
      <Stack.Screen name="new-food" options={{ title: 'Create a food' }} />
    </Stack>
  );
  if (first) return stack;
  return (
    <LockProvider value={setLocked}>
      <Backdrop open={open} />
      <Pressable aria-hidden importantForAccessibility="no" disabled={locked || TYPING.includes(path)} onPress={close} style={StyleSheet.absoluteFill} />
      <Animated.View accessibilityViewIsModal style={[s.window, { marginTop: short ? Math.max(inset.top + TOP, tall * 0.42) : inset.top + TOP, marginBottom: inset.bottom + GAP }, still ? { opacity: current.progress } : { transform: [{ translateY: rise }] }]}>
        <View style={s.inside}><SafeAreaInsetsContext.Provider value={NONE}>{stack}</SafeAreaInsetsContext.Provider></View>
      </Animated.View>
    </LockProvider>
  );
}

/** Only pages opened from another page in the window have somewhere to go back to. */
function Back({ page, onPress }: { page?: string; onPress: () => void }) {
  const { c, s } = useStyles();
  const first = useNavigationState((state) => state.routes[0]?.key === page);
  if (first) return null;
  return <Press sink={0.88} accessibilityRole="button" accessibilityLabel="Back" onPress={onPress} style={s.button}><Icon name="chevron-left" size={32} color={c.accentText} /></Press>;
}

const useStyles = themed((c) => StyleSheet.create({
  window: { flex: 1, width: 'auto', marginHorizontal: GAP, borderRadius: 28, backgroundColor: c.ground, boxShadow: '0 16px 48px rgba(8,16,32,0.28)' },
  inside: { flex: 1, borderRadius: 28, borderWidth: 1, borderColor: c.line, overflow: 'hidden' },
  button: { width: 52, height: 48, alignItems: 'center', justifyContent: 'center' },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: c.raised, alignItems: 'center', justifyContent: 'center' },
}));
