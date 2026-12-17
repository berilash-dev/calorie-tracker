import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { DayDots, useRecentDays } from '@/DayDots';
import { Page } from '@/Page';
import { heading, themed } from '@/theme';
import { Card } from '@/ui';

/** The last five weeks on one calendar. */
export default function Weeks() {
  const { c, s } = useStyles();
  const recent = useRecentDays(5);
  return (
    <Page>
      <Text accessibilityRole="header" style={s.title}>Last 5 weeks</Text>
      {recent ? <Card><DayDots days={recent} onOpen={(d) => router.push({ pathname: '/day', params: { date: d.date } })} /></Card> : <ActivityIndicator color={c.accentText} />}
    </Page>
  );
}

const useStyles = themed((c) => StyleSheet.create({ title: heading(c) }));
