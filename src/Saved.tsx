import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { isStill, NATIVE, spring, useGlide } from './motion';
import { f, themed } from './theme';

type Saved = { id: number; text: string };
let count = 0;
let tell: ((text: string) => void) | undefined;
/** Shows a short "it's saved" note with a tick over whichever page is open. */
export const showSaved = (text: string) => tell?.(text);

/** The place the note appears, above the bottom bar. Put it once, over all the pages. */
export function SavedNote() {
  const { s } = useStyles();
  const inset = useSafeAreaInsets();
  const [note, setNote] = useState<Saved | null>(null);
  useEffect(() => {
    tell = (text) => setNote({ id: ++count, text });
    return () => { tell = undefined; };
  }, []);
  return (
    <View accessibilityLiveRegion="polite" style={[s.place, { bottom: inset.bottom + 82 }]}>
      {note ? <Note key={note.id} note={note} onDone={() => setNote((now) => (now === note ? null : now))} /> : null}
    </View>
  );
}

function Note({ note, onDone }: { note: Saved; onDone: () => void }) {
  const { s } = useStyles();
  const [at] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const move = Animated.sequence([
      isStill() ? Animated.timing(at, { toValue: 1, duration: 0, useNativeDriver: NATIVE }) : spring(at, 1),
      Animated.delay(1900),
      Animated.timing(at, { toValue: 0, duration: isStill() ? 0 : 200, useNativeDriver: NATIVE }),
    ]);
    const wait = setTimeout(() => { // by now the page being closed is mostly out of the way
      setShown(true);
      move.start(({ finished }) => { if (finished) onDone(); });
    }, 220);
    return () => { clearTimeout(wait); move.stop(); };
    // Only a new note starts it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note, at]);
  return (
    <Animated.View style={[s.note, { opacity: at, transform: [{ translateY: at.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      <Tick draw={shown} />
      <Text maxFontSizeMultiplier={1.4} style={s.text}>{note.text}</Text>
    </Animated.View>
  );
}

const LENGTH = 17; // of the tick's line, rounded up
function Tick({ draw }: { draw: boolean }) {
  const { c, s } = useStyles();
  const drawn = useGlide(draw ? 1 : 0);
  return (
    <View aria-hidden style={s.disc}>
      <Svg width={26} height={26} viewBox="0 0 26 26">
        {drawn > 0 ? <Path d="M7.5 13.5 L11.3 17.2 L18.7 9.3" fill="none" stroke={c.onAccent} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={[LENGTH, LENGTH]} strokeDashoffset={LENGTH * (1 - drawn)} /> : null}
      </Svg>
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  place: { pointerEvents: 'none', position: 'absolute', left: 20, right: 20, alignItems: 'center', zIndex: 10 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingLeft: 12, paddingRight: 18, borderRadius: 26, backgroundColor: c.tile, borderWidth: 1, borderColor: c.line, boxShadow: '0 4px 16px rgba(0,0,0,0.12)' },
  disc: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.accent },
  text: { ...f.semi, fontSize: 16, color: c.ink, flexShrink: 1 },
}));
