import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Animated, Appearance, Platform, StyleSheet, useColorScheme } from 'react-native';
import { isStill } from './motion';
import { loadLook, saveLook } from './storage';

/** What the person picked: always light, always dark, or the same as their phone. */
export type Look = 'light' | 'dark' | 'system';

// White space, thin lines and one blue. The blue marks progress, what is chosen and the main thing to press.
// `accentText` is the blue for words and icons.
const light = {
  ground: '#F9FAFC', tile: '#FFFFFF', raised: '#EDF0F5', line: '#E3E7EE', dot: '#CDD4E0',
  ink: '#161B24', soft: '#5C6675', thumb: '#FFFFFF',
  accent: '#1D5FD0', onAccent: '#FFFFFF', accentText: '#1D5FD0', accentSoft: '#E4EDFB',
  error: '#B3261E', errorSoft: '#FBEAE8',
};
export type Colors = typeof light;
const dark: Colors = {
  ground: '#101318', tile: '#181C23', raised: '#252B35', line: '#2A313C', dot: '#3C4656',
  ink: '#F1F3F7', soft: '#A2ABBA', thumb: '#414A58',
  accent: '#4C8DF6', onAccent: '#05122B', accentText: '#7FB0FF', accentSoft: '#1A2F52',
  error: '#FF9C91', errorSoft: '#3A2422',
};
export const colors = { dark, light };

// Each weight is its own font file, so these are used instead of fontWeight.
export const f = {
  regular: { fontFamily: 'SchibstedGrotesk_400Regular' },
  medium: { fontFamily: 'SchibstedGrotesk_500Medium' },
  semi: { fontFamily: 'SchibstedGrotesk_600SemiBold' },
  bold: { fontFamily: 'SchibstedGrotesk_700Bold' },
};

export const card = (c: Colors) => ({ backgroundColor: c.tile, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: c.line });
/** The large heading on every page. */
export const heading = (c: Colors) => ({ ...f.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, color: c.ink });

const Context = createContext<{ mode: 'light' | 'dark'; look: Look; setLook: (l: Look) => Promise<void> }>({ mode: 'light', look: 'light', setLook: async () => {} });
export const useLook = () => useContext(Context);

/** Builds a file's styles once for each mode. The hook it returns gives the ones in use. */
export function themed<T>(make: (c: Colors) => T) {
  const styles = { dark: make(dark), light: make(light) };
  return function useStyles() {
    const { mode } = useContext(Context);
    return { c: colors[mode], s: styles[mode] };
  };
}
export const useColors = () => colors[useContext(Context).mode];

export function LookProvider({ children }: { children: ReactNode }) {
  const [look, setLook] = useState<Look | null>(null);
  const phone = useColorScheme();
  useEffect(() => { loadLook().then(setLook).catch(() => setLook('light')); }, []);
  // Keeps the phone's own parts, such as the keyboard, in the same mode.
  useEffect(() => { if (look && Platform.OS !== 'web') Appearance.setColorScheme(look === 'system' ? 'unspecified' : look); }, [look]);

  const mode = look === 'dark' || (look === 'system' && phone === 'dark') ? 'dark' : 'light';
  const value = useMemo(() => ({
    mode, look: look ?? 'light',
    setLook: async (next: Look) => { setLook(next); await saveLook(next); },
  } as const), [mode, look]);
  // On the website, the strip behind the clock and the space around the page follow the mode too.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.body.style.backgroundColor = colors[mode].ground;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors[mode].ground);
  }, [mode]);
  if (!look) return null; // the opening screen is still showing
  return <Context.Provider value={value}>{children}<Fade key={mode} color={colors[mode].ground} /></Context.Provider>;
}

/** Softens the switch between light and dark. Nothing shows the first time, when the app opens. */
let opened = false;
function Fade({ color }: { color: string }) {
  const [at] = useState(() => new Animated.Value(opened && !isStill() ? 1 : 0));
  useEffect(() => {
    opened = true;
    Animated.timing(at, { toValue: 0, duration: 380, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [at]);
  return <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { pointerEvents: 'none', backgroundColor: color, opacity: at }]} />;
}
