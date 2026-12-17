import { useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NATIVE } from './motion';
import { f, heading, themed } from './theme';

/** A scrolling page under a header. */
export function Page({ children }: { children: ReactNode }) {
  const { s } = useStyles();
  const inset = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: inset.bottom + 28 }}>
        <View style={s.column}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** A main page. Its large title moves into a slim bar once it scrolls away, as on an iPhone. `spread` shares out the empty space on pages with little on them. */
export function TabPage({ title, detail, actions, spread, children }: { title: string; detail?: string; actions?: ReactNode; spread?: boolean; children: ReactNode }) {
  const { s } = useStyles();
  const inset = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(0));
  const [scroll] = useState(() => Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: NATIVE }));
  const shown = y.interpolate({ inputRange: [26, 54], outputRange: [0, 1], extrapolate: 'clamp' });
  return (
    <View style={s.page}>
      <Animated.ScrollView onScroll={scroll} scrollEventThrottle={16} contentContainerStyle={{ flexGrow: 1, paddingTop: inset.top + 4, paddingBottom: spread ? 0 : 28 }}>
        <View style={[s.column, spread && s.full]}>
          <View style={s.top}>
            <View style={s.grow}>
              <Text accessibilityRole="header" accessibilityLiveRegion={actions ? 'polite' : 'none'} numberOfLines={2} style={s.title}>{title}</Text>
              {detail ? <Text style={s.detail}>{detail}</Text> : null}
            </View>
            {actions}
          </View>
          {spread ? <View style={s.spread}>{children}</View> : children}
        </View>
      </Animated.ScrollView>
      <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" style={[s.bar, { paddingTop: inset.top, opacity: shown }]}>
        <Text numberOfLines={1} style={s.barTitle}>{title}</Text>
      </Animated.View>
    </View>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.ground },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 20, paddingTop: 12, gap: 16 },
  full: { flexGrow: 1 },
  spread: { flexGrow: 1, justifyContent: 'space-evenly', gap: 28 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grow: { flex: 1 },
  title: { ...heading(c), fontSize: 36, lineHeight: 42, letterSpacing: -1 },
  detail: { ...f.regular, fontSize: 16, lineHeight: 22, color: c.soft },
  bar: { pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: c.ground, borderBottomWidth: 1, borderColor: c.line, alignItems: 'center' },
  barTitle: { ...f.semi, fontSize: 17, lineHeight: 46, color: c.ink },
}));
