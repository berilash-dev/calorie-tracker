import { SchibstedGrotesk_400Regular } from '@expo-google-fonts/schibsted-grotesk/400Regular';
import { SchibstedGrotesk_500Medium } from '@expo-google-fonts/schibsted-grotesk/500Medium';
import { SchibstedGrotesk_600SemiBold } from '@expo-google-fonts/schibsted-grotesk/600SemiBold';
import { SchibstedGrotesk_700Bold } from '@expo-google-fonts/schibsted-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { Stack, type StackNavigationOptions } from 'expo-router/js-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { askToInstall, InstallPage, keepData } from '@/install';
import { SavedNote } from '@/Saved';
import { StoreProvider, useStoreStatus } from '@/store';
import { f, LookProvider, themed, useLook } from '@/theme';
import { Button } from '@/ui';

// A link from the widget straight to a window still has the main pages behind it.
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync().catch(() => {}); // keep the opening screen up until the fonts and saved data are ready

// Closing is quicker than opening, so leaving a window never feels slow.
const rise = (stiffness: number) => ({ animation: 'spring' as const, config: { stiffness, damping: 500, mass: 3, overshootClamping: true, restDisplacementThreshold: 10, restSpeedThreshold: 10 } });
const PACE: StackNavigationOptions['transitionSpec'] = { open: rise(1000), close: rise(2600) };

export default function Layout() {
  const [loaded, fontError] = useFonts({ SchibstedGrotesk_400Regular, SchibstedGrotesk_500Medium, SchibstedGrotesk_600SemiBold, SchibstedGrotesk_700Bold });
  if (!loaded && !fontError) return null; // the opening screen still shows; if the fonts fail, the phone's own font is used
  return (
    <SafeAreaProvider>
      <LookProvider><StoreProvider><Pages /></StoreProvider></LookProvider>
    </SafeAreaProvider>
  );
}

function Pages() {
  const { c, s } = useStyles();
  const { status, retry, store } = useStoreStatus();
  const { mode } = useLook();
  const ready = !!store || status === 'failed';
  const [invite, setInvite] = useState(askToInstall);
  const started = !!store?.profile;
  useEffect(() => { if (started) keepData(); }, [started]);
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  if (!store) {
    return (
      <View style={s.center}>
        {status === 'failed' ? (
          <>
            <Text style={s.text}>Your saved data couldn't be opened.</Text>
            <Button onPress={retry}>Try again</Button>
          </>
        ) : <ActivityIndicator color={c.accentText} />}
      </View>
    );
  }
  if (invite && !started) return <InstallPage onSkip={() => setInvite(false)} />;
  // The window handles its own look and movement, so this only sets the pace and the swipe down to close.
  const first = !store.profile; // setting up for the first time, there is no page behind
  const window: StackNavigationOptions = first ? { cardStyle: { backgroundColor: c.ground } } : {
    presentation: 'transparentModal', animation: 'slide_from_bottom', gestureDirection: 'vertical', transitionSpec: PACE, cardOverlayEnabled: false,
    cardStyleInterpolator: () => ({}), cardStyle: { backgroundColor: 'transparent' },
  };
  return (
    <View style={s.behind}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, cardStyle: { backgroundColor: c.ground } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(window)" options={window} />
      </Stack>
      <SavedNote />
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  behind: { flex: 1, backgroundColor: c.ground },
  center: { flex: 1, backgroundColor: c.ground, justifyContent: 'center', padding: 24, gap: 16 },
  text: { ...f.medium, fontSize: 17, textAlign: 'center', color: c.ink },
}));
