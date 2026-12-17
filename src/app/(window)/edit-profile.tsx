import { router } from 'expo-router';
import { Page } from '@/Page';
import { ProfileScreen } from '@/ProfileScreen';
import { useStore } from '@/store';

export default function EditProfile() {
  const { profile, setProfile } = useStore();
  return (
    <Page>
      <ProfileScreen profile={profile} onSave={async (p) => {
        await setProfile(p);
        if (router.canGoBack()) router.back();
        else router.replace('/profile');
      }} />
    </Page>
  );
}
