import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { f, heading, themed } from './theme';
import { Button, Icon, type IconName } from './ui';

/** An iPhone or iPad showing the website in a browser, not from its home screen icon. iPads say they are Macs, but Macs have no touch screen. */
export function askToInstall() {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return apple && !window.matchMedia('(display-mode: standalone)').matches;
}

/** Asks the browser not to clear the saved meals when the phone runs low on space. */
export function keepData() { void navigator.storage?.persist?.().catch(() => {}); }

const STEPS: { icon: IconName; text: string }[] = [
  { icon: 'export-variant', text: 'Open this page in Safari and tap Share. If you can\'t see it, tap the ••• button first.' },
  { icon: 'plus-box-outline', text: 'Choose Add to Home Screen, then tap Add.' },
  { icon: 'cellphone', text: 'Open Calories from your home screen.' },
];

/** Shown before anything is saved, because an iPhone keeps the browser's data and the home screen app's data apart. */
export function InstallPage({ onSkip }: { onSkip: () => void }) {
  const { c, s } = useStyles();
  const inset = useSafeAreaInsets();
  return (
    <ScrollView style={s.page} contentContainerStyle={[s.content, { paddingTop: inset.top + 32, paddingBottom: inset.bottom + 24 }]}>
      <View style={s.column}>
        <Image source={{ uri: '/icon-192.png' }} aria-hidden style={s.icon} />
        <View style={s.words}>
          <Text accessibilityRole="header" style={s.title}>Add it to your home screen</Text>
          <Text style={s.text}>It then opens like an app, and your meals are saved there.</Text>
        </View>
        <View style={s.steps}>
          {STEPS.map((x) => (
            <View key={x.icon} style={s.step}>
              <View style={s.round}><Icon name={x.icon} size={24} color={c.accentText} /></View>
              <Text style={s.stepText}>{x.text}</Text>
            </View>
          ))}
        </View>
        <View style={s.skip}>
          <Button kind="second" onPress={onSkip}>Use it in the browser</Button>
          <Text style={s.small}>Meals you log in the browser won't move to the home screen app.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.ground },
  content: { flexGrow: 1, paddingHorizontal: 24 },
  column: { flexGrow: 1, width: '100%', maxWidth: 480, alignSelf: 'center', justifyContent: 'space-between', gap: 32 },
  icon: { width: 84, height: 84, borderRadius: 20 },
  words: { gap: 8 },
  title: { ...heading(c), fontSize: 36, lineHeight: 42, letterSpacing: -1 },
  text: { ...f.regular, fontSize: 17, lineHeight: 25, color: c.soft },
  steps: { gap: 22 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  stepText: { ...f.medium, flex: 1, fontSize: 17, lineHeight: 24, color: c.ink },
  skip: { gap: 10 },
  small: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft, textAlign: 'center' },
}));
