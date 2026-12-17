import { BlurTargetView } from 'expo-blur';
import { Redirect, Tabs } from 'expo-router';
import { useStill } from '@/motion';
import { useStore } from '@/store';
import { TabBar } from '@/TabBar';
import { useColors } from '@/theme';
import { pages } from '@/Window';

export default function TabLayout() {
  const c = useColors();
  const { profile } = useStore();
  const still = useStill();
  if (!profile) return <Redirect href="/edit-profile" />;
  return (
    <BlurTargetView ref={pages} style={{ flex: 1, backgroundColor: c.ground }}>
    <Tabs screenOptions={{ headerShown: false, animation: still ? 'none' : 'shift', sceneStyle: { backgroundColor: c.ground } }} tabBar={({ state }) => <TabBar current={state.routes[state.index].name} />}>
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="gym" options={{ title: 'Gym' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
    </BlurTargetView>
  );
}
