import { FlexWidget, ListWidget, registerWidgetTaskHandler, requestPinWidget, requestWidgetUpdate, SvgWidget, TextWidget, type WidgetInfo } from 'react-native-android-widget';
import { caloriesToday, type CaloriesToday } from './activity';
import { dayKey, formatNumber as show } from './food';
import { gymDays, type GymLog } from './gym';
import { shortDate, weekday, weekDays, weekStart } from './history';
import { loadDay, loadGym, loadMoved, loadProfile } from './storage';
import { colors, type Colors } from './theme';

const NAME = 'Gym'; // the same as in app.json; changing it would remove widgets people already added
export const canPinWidget = true;
const SEMI = 'SchibstedGrotesk_600SemiBold', REGULAR = 'SchibstedGrotesk_400Regular';
const PAD = 14;
const hex = (c: string) => c as `#${string}`;

type Shown = { date: string; log: GymLog; calories: CaloriesToday | null };
async function readShown(): Promise<Shown> {
  const date = dayKey(new Date());
  const [log, profile, day, moved] = await Promise.all([loadGym(), loadProfile(), loadDay(date), loadMoved()]);
  return { date, log, calories: profile ? caloriesToday(profile, day, moved, date) : null };
}

/** Two pages, each as tall as the widget: the gym question, then the calories left. */
function Widget({ shown, width, height, c }: { shown: Shown; width: number; height: number; c: Colors }) {
  const narrow = width < 310; // the smallest size has no room for the ring or the long words
  return (
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', backgroundColor: hex(c.tile), borderRadius: 24, overflow: 'hidden' }}>
      <ListWidget style={{ width: 'match_parent', height: 'match_parent' }}>
        <Sheet c={c} height={height} at={0}><GymSheet {...shown} narrow={narrow} low={height < 125} c={c} /></Sheet>
        <Sheet c={c} height={height} at={1}><CalorieSheet calories={shown.calories} size={narrow ? 0 : Math.min(height - 2 * PAD, 100)} c={c} /></Sheet>
      </ListWidget>
    </FlexWidget>
  );
}

/** One page, with the two small dots that show there is more to scroll to. */
function Sheet({ c, height, at, children }: { c: Colors; height: number; at: number; children: React.JSX.Element }) {
  return (
    <FlexWidget style={{ width: 'match_parent', height, padding: PAD, flexDirection: 'row', alignItems: 'center', flexGap: 10 }}>
      <FlexWidget style={{ flex: 1, height: 'match_parent' }}>{children}</FlexWidget>
      <FlexWidget style={{ flexDirection: 'column', flexGap: 5 }}>
        {[0, 1].map((i) => <FlexWidget key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: hex(i === at ? c.accent : c.dot) }} />)}
      </FlexWidget>
    </FlexWidget>
  );
}

function GymSheet({ date, log, narrow, low, c }: Omit<Shown, 'calories'> & { narrow: boolean; low: boolean; c: Colors }) {
  const answer = log[date], answered = answer !== undefined;
  const month = gymDays(log, date.slice(0, 7)), year = gymDays(log, date.slice(0, 4));
  return (
    <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri: 'calorieapp://gym' }} accessibilityLabel="Open the gym page" style={{ width: 'match_parent', height: 'match_parent', justifyContent: 'space-between' }}>
      <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center' }}>
        <FlexWidget style={{ flex: 1 }}>
          <TextWidget maxLines={1} truncate="END" style={{ fontSize: 18, fontFamily: SEMI, color: hex(c.ink) }} text={!answered ? 'Did you go to the gym?' : !answer ? 'No gym today' : narrow ? 'Gym done' : 'You went to the gym'} />
          <TextWidget maxLines={1} truncate="END" style={{ fontSize: 13, fontFamily: REGULAR, color: hex(c.soft) }} text={answered ? narrow ? `${month} this month` : `${month} this month, ${year} this year` : `${weekday(date)}, ${shortDate(date)}`} />
        </FlexWidget>
        {answered ? <Tap c={c} date={date} went={null} label="Change" /> : null}
      </FlexWidget>
      {answered ? <Ticks log={log} date={date} size={narrow ? 26 : 32} c={c} /> : (
        <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', flexGap: 10 }}>
          <Tap c={c} date={date} went label="Yes" main low={low} />
          <Tap c={c} date={date} went={false} label="No" wide low={low} />
        </FlexWidget>
      )}
    </FlexWidget>
  );
}

function Ticks({ log, date, size, c }: { log: GymLog; date: string; size: number; c: Colors }) {
  return (
    <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between' }}>
      {weekDays(weekStart(date)).map((d) => (
        <FlexWidget key={d} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: hex(log[d] ? c.accent : c.raised), ...(d === date ? { borderWidth: 2, borderColor: hex(c.accent) } : {}) }}>
          {log[d]
            ? <SvgWidget style={{ width: 16, height: 16 }} svg={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 7" fill="none" stroke="${c.onAccent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`} />
            : <TextWidget style={{ fontSize: 12, fontFamily: SEMI, color: hex(c.soft) }} text={weekday(d).slice(0, 1)} />}
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}

function CalorieSheet({ calories, size, c }: { calories: CaloriesToday | null; size: number; c: Colors }) {
  if (!calories) {
    return (
      <FlexWidget clickAction="OPEN_APP" accessibilityLabel="Open Calorie Tracker" style={{ width: 'match_parent', height: 'match_parent', justifyContent: 'center' }}>
        <TextWidget style={{ fontSize: 16, fontFamily: SEMI, color: hex(c.ink) }} text="Open the app to set up your calories" />
      </FlexWidget>
    );
  }
  const { left, eaten, target } = calories;
  const around = 2 * Math.PI * 42, part = Math.min(1, eaten / target);
  const ring = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="${c.raised}" stroke-width="13"/>${part > 0.01 ? `<circle cx="50" cy="50" r="42" fill="none" stroke="${c.accent}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${(around * part).toFixed(1)} ${around.toFixed(1)}" transform="rotate(-90 50 50)"/>` : ''}</svg>`;
  return (
    <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri: 'calorieapp://' }} accessibilityLabel={`${show(Math.abs(left))} calories ${left >= 0 ? 'left' : 'over'} today`}
      style={{ width: 'match_parent', height: 'match_parent', flexDirection: 'row', alignItems: 'center', flexGap: 14 }}>
      {size ? <SvgWidget style={{ width: size, height: size }} svg={ring} /> : null}
      <FlexWidget style={{ flex: 1 }}>
        <TextWidget maxLines={1} style={{ fontSize: 34, fontFamily: SEMI, letterSpacing: -0.03, color: hex(c.ink) }} text={show(Math.abs(left))} />
        <TextWidget maxLines={1} style={{ fontSize: 14, fontFamily: REGULAR, color: hex(c.soft) }} text={left >= 0 ? 'calories left' : 'calories over'} />
      </FlexWidget>
      <FlexWidget clickAction="OPEN_URI" clickActionData={{ uri: 'calorieapp://scan' }} accessibilityLabel="Scan a meal" style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: hex(c.accent) }}>
        <SvgWidget style={{ width: 26, height: 26 }} svg={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M9 3.5 7.6 5.5H4.5A2 2 0 0 0 2.5 7.5V18a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V7.5a2 2 0 0 0-2-2h-3.1L15 3.5Z" fill="${c.onAccent}"/><circle cx="12" cy="12.5" r="4.2" fill="none" stroke="${c.accent}" stroke-width="2"/></svg>`} />
      </FlexWidget>
    </FlexWidget>
  );
}

function Tap({ c, date, went, label, main, wide, low }: { c: Colors; date: string; went: boolean | null; label: string; main?: boolean; wide?: boolean; low?: boolean }) {
  return (
    <FlexWidget clickAction="ANSWER" clickActionData={{ date, went }} accessibilityLabel={label}
      style={{ ...(main || wide ? { flex: 1, height: low ? 38 : 48 } : { paddingHorizontal: 12, height: 36 }), borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: hex(main ? c.accent : c.raised) }}>
      <TextWidget style={{ fontSize: main || wide ? 16 : 13, fontFamily: SEMI, color: hex(main ? c.onAccent : c.ink) }} text={label} />
    </FlexWidget>
  );
}

const picture = (shown: Shown, info: WidgetInfo) => {
  const size = { width: info.width, height: Math.max(info.height, 100) }; // some home screens report no size at first
  return { light: <Widget shown={shown} {...size} c={colors.light} />, dark: <Widget shown={shown} {...size} c={colors.dark} /> };
};

/** Redraws the widget, wherever it is on the home screen, from what is saved. */
export async function drawWidget() {
  const shown = await readShown();
  await requestWidgetUpdate({ widgetName: NAME, renderWidget: (info) => picture(shown, info) });
}
/** Asks the phone to offer the widget. False if its home screen can't. */
export const pinWidget = () => requestPinWidget({ widgetName: NAME }).then(Boolean);

/** Answers taps on the widget, even while the app is closed. Every half hour the phone also asks for a new picture, so a new day asks again. */
export function registerWidget() {
  registerWidgetTaskHandler(async ({ widgetAction, clickAction, clickActionData, renderWidget, widgetInfo }) => {
    if (widgetAction === 'WIDGET_DELETED') return;
    if (widgetAction === 'WIDGET_CLICK' && clickAction === 'ANSWER') {
      const { setGym } = await import('./gymStore');
      // The answer belongs to the day shown on the widget, which may be yesterday just after midnight.
      const { date, went } = clickActionData as { date: string; went?: boolean | null };
      await setGym(date, went ?? null);
    }
    renderWidget(picture(await readShown(), widgetInfo));
  });
}
