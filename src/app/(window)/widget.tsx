import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { canPinWidget, pinWidget } from '@/homeWidget';
import { Page } from '@/Page';
import { f, heading, themed } from '@/theme';
import { Button } from '@/ui';

const BY_HAND = 'Touch and hold an empty spot on your home screen, choose Widgets, then Calorie Tracker.';

/** Adds the widget to the phone's home screen. */
export default function WidgetPage() {
  const { s } = useStyles();
  const [note, setNote] = useState('');
  const add = () => pinWidget()
    .then((ok) => setNote(ok ? '' : `Your home screen can't add it from here. ${BY_HAND}`))
    .catch(() => setNote('The widget only works in the installed app, not in Expo Go.'));
  return (
    <Page>
      <Text accessibilityRole="header" style={s.title}>Home screen widget</Text>
      <Text style={s.text}>Tick your gym day without opening the app. Scroll down on it to see your calories left and scan a meal.</Text>
      {canPinWidget ? <Button icon="plus" onPress={() => void add()}>Add the widget</Button> : <Text style={s.text}>Widgets only work on Android phones.</Text>}
      {note ? <Text accessibilityLiveRegion="polite" style={s.note}>{note}</Text> : null}
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  title: heading(c),
  text: { ...f.regular, fontSize: 16, lineHeight: 23, color: c.soft },
  note: { ...f.medium, fontSize: 15, lineHeight: 21, color: c.ink },
}));
