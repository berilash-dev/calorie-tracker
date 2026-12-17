<p align="center"><img src="public/icon-192.png" width="96" alt="A dumbbell over a food bowl" /></p>

<h1 align="center">Calorie Tracker</h1>

<p align="center">A free, minimal app for meals, calories and gym days. Photograph a plate, say how much you had, and it's logged.</p>

<p align="center"><b><a href="https://calorie-tracker.mealscan-app.workers.dev">Open the web version</a></b></p>

![Five screens: today's calories, scanning a meal, the gym page, a week in detail, and dark mode](docs/screens.png)

## What it does

- **Meal scan.** AI finds each food in a photo, then the app asks how much of each you had.
- **Daily calories.** One ring shows what's left, with protein, carbs and fat a tap away.
- **A calorie target that fits you.** Worked out from your details with the Mifflin-St Jeor formula, with a safe lower limit.
- **History.** Each week's deficit or surplus against the calories that keep your weight the same.
- **Gym log.** Tick the day, then see your week, month and year.
- **Android extras.** A home screen widget, and calories burned from Health Connect.
- **Private by design.** No account. Your log stays on your device.

<img src="docs/widget.png" width="340" alt="The two pages of the Android widget: gym days this week, and calories left today" />

## How it's built

| Part | Made with |
|---|---|
| App (Android and web) | React Native, Expo SDK 58, Expo Router, TypeScript |
| Widget | `react-native-android-widget` |
| Activity | Health Connect |
| Meal scan server | Cloudflare Workers, with Gemma 4 on Workers AI |
| Daily scan limits | A Durable Object, which keeps the app inside the free plan |

**How a scan works:** the app shrinks the photo, which also removes hidden details such as location, and sends it to the server. The server asks the AI what is on the plate, checks the reply, and sends back a list of foods. The server code doesn't save the photo.

## Run it yourself

You need [Node.js](https://nodejs.org).

```bash
npm install
npx expo start --web
```

Everything except the scanner works straight away. To use the scanner, put the server on your own free Cloudflare account:

```bash
cd server
npm install
npx wrangler deploy
```

Then copy `.env.example` to `.env` and put your server's address in it. To use your own website too, change `WEBSITE` in `server/src/scan.ts` to its address.

The widget and Health Connect need a full Android build, not Expo Go:

```bash
npx eas-cli@latest build --platform android --profile preview
```

## Checks

```bash
npm test && npm run typecheck && npm run lint
cd server && npm test
```

## Where things are

| Folder | What's inside |
|---|---|
| `src/app` | The screens |
| `src` | Shared parts, calorie and history maths, and their tests |
| `server` | The meal scan server |
| `public` | Icons and settings for the web version |

---

Calorie figures are estimates. This app is not a medical device and does not give medical advice. The pictures show sample data.
