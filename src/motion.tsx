import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

// Asked once at the start and kept up to date, so the first movement already respects it.
let still = false;
const ready = AccessibilityInfo.isReduceMotionEnabled().then((v) => { still = v; }).catch(() => undefined);
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { still = v; });

export const isStill = () => still;
export const NATIVE = Platform.OS !== 'web';

/** Whether the phone is set to reduce motion. */
export function useStill() {
  const [now, setNow] = useState(still);
  useEffect(() => {
    void ready.then(() => setNow(still));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setNow);
    return () => sub.remove();
  }, []);
  return now;
}

/** Settles the way iPhone controls do: quick, with no bounce past the end. */
export const spring = (value: Animated.Value, toValue: number, native = NATIVE) =>
  Animated.spring(value, { toValue, stiffness: 320, damping: 34, mass: 1, overshootClamping: true, useNativeDriver: native });

/** An animated value that springs to `to` whenever it changes. */
export function useSpring(to: number, native = NATIVE) {
  const [value] = useState(() => new Animated.Value(to));
  useEffect(() => {
    if (still) { value.setValue(to); return; }
    const move = spring(value, to, native);
    move.start();
    return () => move.stop();
  }, [to, value, native]);
  return value;
}

/** A number that counts smoothly to a new value, or jumps there if the phone is set to reduce motion. */
export function useGlide(to: number, ms = 800) {
  const calm = useStill();
  const [now, setNow] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const begin = from.current, started = Date.now();
    let frame = requestAnimationFrame(function step() {
      const t = calm ? 1 : Math.min(1, (Date.now() - started) / ms);
      from.current = begin + (to - begin) * (1 - (1 - t) ** 4);
      setNow(from.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [to, calm, ms]);
  return now;
}

const Pressed = Animated.createAnimatedComponent(Pressable);

/** A button or card that sinks slightly under the finger and springs back. */
export function Press({ style, sink = 0.96, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; sink?: number }) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (n: number) => { if (!still) spring(scale, n).start(); };
  return <Pressed {...rest} onPressIn={() => to(sink)} onPressOut={() => to(1)} style={[style, { transform: [{ scale }] }]} />;
}

const SHIFT = { right: { x: 48, y: 0 }, left: { x: -48, y: 0 }, below: { x: 0, y: 14 } };

/** Fades and slides its content in when it first appears. Give it a new `key` to play it again. */
export function Appear({ from = 'below', style, children }: { from?: keyof typeof SHIFT; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const [at] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    const move = Animated.spring(at, { toValue: 1, stiffness: 210, damping: 29, mass: 1, overshootClamping: true, useNativeDriver: NATIVE });
    move.start();
    return () => move.stop();
  }, [at]);
  const { x, y } = SHIFT[from];
  const slide = (n: number) => at.interpolate({ inputRange: [0, 1], outputRange: [n, 0] });
  return <Animated.View style={[style, { opacity: at, transform: [{ translateX: slide(x) }, { translateY: slide(y) }] }]}>{children}</Animated.View>;
}

/** The coloured part of a bar. It grows to its share of the space. */
export function Grow({ part, across, style }: { part: number; across?: boolean; style: StyleProp<ViewStyle> }) {
  const [size] = useState(() => new Animated.Value(still ? part : 0));
  useEffect(() => {
    if (still) { size.setValue(part); return; }
    const move = Animated.spring(size, { toValue: part, stiffness: 120, damping: 22, mass: 1, overshootClamping: true, useNativeDriver: false });
    move.start();
    return () => move.stop();
  }, [part, size]);
  const length = size.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return <Animated.View style={[style, across ? { width: length } : { height: length }]} />;
}

/** Shakes its content when `on` changes to a new value, to point out a mistake. Nothing happens while `on` is empty. */
export function Shake({ on, style, children }: { on: unknown; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const [x] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!on || still) return;
    const leg = (toValue: number, duration: number) => Animated.timing(x, { toValue, duration, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: NATIVE });
    const move = Animated.sequence([leg(6, 80), leg(-6, 80), leg(4, 60), leg(0, 60)]);
    move.start();
    return () => { move.stop(); x.setValue(0); };
  }, [on, x]);
  return <Animated.View style={[style, { transform: [{ translateX: x }] }]}>{children}</Animated.View>;
}

/** A soft band of light that keeps passing over whatever it is placed on. */
export function Shimmer() {
  const calm = useStill();
  const [width, setWidth] = useState(0);
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (calm || !width) return;
    at.setValue(0);
    const move = Animated.loop(Animated.sequence([
      Animated.timing(at, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
      Animated.delay(350),
    ]));
    move.start();
    return () => move.stop();
  }, [at, calm, width]);
  const band = width * 0.7;
  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, { overflow: 'hidden', pointerEvents: 'none' }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {calm || !width ? null : (
        <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: band, transform: [{ translateX: at.interpolate({ inputRange: [0, 1], outputRange: [-band, width] }) }] }}>
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="shimmer" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
                <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.5} />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#shimmer)" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}
