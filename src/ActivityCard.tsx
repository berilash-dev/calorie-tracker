import { useState } from 'react';
import { Linking, StyleSheet, Text } from 'react-native';
import { formatNumber as show } from './food';
import type { Access } from './health';
import { useStore, type Health } from './store';
import { f, themed } from './theme';
import { Alert, Button, Card } from './ui';

const PROBLEM: Record<Exclude<Access, 'ok'>, string> = {
  app: 'This only works in the installed app, not in Expo Go.',
  install: "Your phone needs Google's free Health Connect app first. Install or update it, then try again.",
  phone: "This isn't available on this device. It needs an Android phone with Health Connect.",
  denied: 'Permission was not given, so nothing was connected. You can allow it in Health Connect, under App permissions.',
};
const STATE: Record<Exclude<Health, 'off'>, string> = {
  on: 'Your calorie target goes up as you move.',
  empty: "Connected, but no activity has arrived this week, so your profile's activity level is used. In Google Fit, open Settings and turn on Health Connect sync.",
  failed: "Your activity couldn't be read, so your profile's activity level is used. Try connecting again.",
};

/** Connects the phone's activity, such as Google Fit, so real movement sets the day's calories. */
export function ActivityCard() {
  const { s } = useStyles();
  const { health, active, connectActivity, disconnectActivity } = useStore();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Access | 'error' | null>(null);
  async function run(job: () => Promise<Access | void>) {
    setBusy(true);
    setProblem(null);
    try {
      const access = await job();
      if (access && access !== 'ok') setProblem(access);
    } catch {
      setProblem('error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card title="Activity">
      {health === 'off' ? (
        <Text style={s.text}>Use the calories you burn by moving, from Google Fit, your watch or any app that shares with Health Connect. The app only reads calories burned, and they stay on your phone.</Text>
      ) : (
        <>
          {active !== null ? <Text style={s.number}>{show(active)}<Text style={s.text}> calories burned by moving today</Text></Text> : null}
          <Text style={s.text}>{STATE[health]}</Text>
        </>
      )}
      {problem && problem !== 'ok' ? <Alert>{problem === 'error' ? "That didn't work. Please try again." : PROBLEM[problem]}</Alert> : null}
      {problem === 'install' ? <Button kind="second" onPress={() => void Linking.openURL('https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata').catch(() => setProblem('error'))}>Get Health Connect</Button> : null}
      {health === 'off' || health === 'failed' ? <Button kind="second" icon="heart-pulse" disabled={busy} onPress={() => void run(connectActivity)}>Connect my activity</Button> : null}
      {health !== 'off' ? <Button kind="plain" disabled={busy} onPress={() => void run(disconnectActivity)}>Stop using my activity</Button> : null}
    </Card>
  );
}

const useStyles = themed((c) => StyleSheet.create({
  text: { ...f.regular, fontSize: 15, lineHeight: 21, letterSpacing: 0, color: c.soft },
  number: { ...f.semi, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, color: c.ink },
}));
