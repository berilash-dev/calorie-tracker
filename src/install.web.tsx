import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { f, heading, themed } from './theme';
import { Button, Icon, type IconName } from './ui';

// Always the newest version. .github/workflows/release.yml puts it there.
const ANDROID_APP = 'https://github.com/berilash-dev/calorie-tracker/releases/latest/download/Calorie-Tracker.apk';

/** iPads say they are Macs, but Macs have no touch screen. */
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isAndroid = () => /Android/.test(navigator.userAgent);

/** The website is open in a browser, not from a home screen icon. */
export const showWelcome = () => !window.matchMedia('(display-mode: standalone)').matches;
export const canGetAndroid = () => !isApple();
export function getAndroid() { window.location.assign(ANDROID_APP); }

/** Asks the browser not to clear the saved meals when the phone runs low on space. */
export function keepData() { void navigator.storage?.persist?.().catch(() => {}); }

const STEPS: { icon: IconName; text: string }[] = [
  { icon: 'export-variant', text: 'Open this page in Safari and tap Share. If you can\'t see it, tap the ••• button first.' },
  { icon: 'plus-box-outline', text: 'Choose Add to Home Screen, then tap Add.' },
  { icon: 'cellphone', text: 'Open Calories from your home screen.' },
];

/** The first page of the website. It comes before anything is saved, because what is logged in the browser doesn't move to the phone's app or home screen icon. */
export function WelcomePage({ onSkip }: { onSkip: () => void }) {
  const { c, s } = useStyles();
  const inset = useSafeAreaInsets();
  const apple = isApple();
  return (
    <ScrollView style={s.page} contentContainerStyle={[s.content, { paddingTop: inset.top + 32, paddingBottom: inset.bottom + 24 }]}>
      <View style={s.column}>
        <Image source={{ uri: '/icon-192.png' }} aria-hidden style={s.icon} />
        <View style={s.words}>
          <Text accessibilityRole="header" style={s.title}>Your gym buddy</Text>
          <Text style={s.text}>Tick off gym days, scan your meals and see how many calories you have left today.</Text>
        </View>
        {apple ? (
          <View style={s.steps}>
            <Text accessibilityRole="header" style={s.heading}>Put it on your home screen</Text>
            {STEPS.map((x) => (
              <View key={x.icon} style={s.step}>
                <View style={s.round}><Icon name={x.icon} size={24} color={c.accentText} /></View>
                <Text style={s.stepText}>{x.text}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <View style={s.actions}>
          {apple ? null : (
            <>
              <Button icon="android" onPress={getAndroid}>Download for Android</Button>
              <Text style={s.small}>Free, about 100 MB. Open the file when it's downloaded. Android may ask you to allow installs from your browser.</Text>
            </>
          )}
          <Button kind="second" onPress={onSkip}>Use it in the browser</Button>
          <Text style={s.small}>{apple ? "Meals you log in the browser won't move to the home screen app."
            : isAndroid() ? "Meals you log in the browser won't move to the Android app."
            : 'Got an iPhone? Open this page in Safari on it, and it shows you how to add the app.'}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.ground },
  content: { flexGrow: 1, paddingHorizontal: 24 },
  column: { flexGrow: 1, width: '100%', maxWidth: 480, maxHeight: 900, alignSelf: 'center', justifyContent: 'space-between', gap: 28 },
  icon: { width: 84, height: 84, borderRadius: 20 },
  words: { gap: 10 },
  title: { ...heading(c), fontSize: 42, lineHeight: 48, letterSpacing: -1.4 },
  text: { ...f.regular, fontSize: 18, lineHeight: 27, color: c.soft },
  heading: { ...f.semi, fontSize: 18, color: c.ink },
  steps: { gap: 20 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  stepText: { ...f.medium, flex: 1, fontSize: 17, lineHeight: 24, color: c.ink },
  actions: { gap: 10 },
  small: { ...f.regular, fontSize: 14, lineHeight: 20, color: c.soft, textAlign: 'center', marginBottom: 8 },
}));
