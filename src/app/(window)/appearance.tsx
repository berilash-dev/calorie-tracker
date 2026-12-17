import { useState } from 'react';
import { Page } from '@/Page';
import { useLook, type Look } from '@/theme';
import { Alert, Choice } from '@/ui';

export default function Appearance() {
  const { look, setLook } = useLook();
  const [failed, setFailed] = useState(false);
  const pick = (next: Look) => { setLook(next).then(() => setFailed(false)).catch(() => setFailed(true)); };
  return (
    <Page>
      <Choice stacked label="Light or dark" value={look} onChange={pick} options={[
        { value: 'light', label: 'Light', icon: 'white-balance-sunny' }, { value: 'dark', label: 'Dark', icon: 'weather-night' }, { value: 'system', label: 'Same as phone', icon: 'cellphone' }]} />
      {failed ? <Alert>{"Your choice couldn't be saved, so it may change back next time."}</Alert> : null}
    </Page>
  );
}
