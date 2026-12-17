import { BlurView } from 'expo-blur';
import { createContext, createRef, useContext, useEffect, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useGlide } from './motion';
import { useLook } from './theme';

/** The space left around a window, where the blurred page shows. */
export const GAP = 12;
/** The main pages. Android needs to be told what to blur. */
export const pages = createRef<ComponentRef<typeof View>>();

const Lock = createContext<(locked: boolean) => void>(() => {});
export const LockProvider = Lock.Provider;
/** While true, a stray swipe or a tap outside can't close the window and lose what is in it. */
export function useWindowLock(locked: boolean) {
  const set = useContext(Lock);
  useEffect(() => { set(locked); return () => set(false); }, [set, locked]);
}

/** Blurs the page behind a window and shades it: darker in light mode, lighter in dark mode, so the window stands out. The blur itself grows, because fading a blurred view makes it flicker. */
export function Backdrop({ open }: { open: boolean }) {
  const { mode } = useLook();
  const at = useGlide(open ? 1 : 0, open ? 420 : 260);
  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <BlurView blurTarget={pages} blurMethod="dimezisBlurViewSdk31Plus" intensity={Math.round(at * 45)} tint={mode} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: mode === 'dark' ? '#5A6A88' : '#0E1A30', opacity: at * (mode === 'dark' ? 0.3 : 0.22) }]} />
    </View>
  );
}
