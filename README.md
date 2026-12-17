<p align="center"><img src="public/icon-192.png" width="96" alt="A dumbbell over a food bowl" /></p>

<h1 align="center">Calorie Tracker, your gym buddy</h1>

<p align="center">It asks if you went to the gym today, and it knows how much you can still eat.</p>

<p align="center">
  <b><a href="https://github.com/berilash-dev/calorie-tracker/releases/latest/download/Calorie-Tracker.apk">Download for Android</a></b>
  &nbsp;·&nbsp;
  <b><a href="https://calorie-tracker.mealscan-app.workers.dev">Open it on iPhone or in a browser</a></b>
</p>

![Five screens: today's calories, scanning a meal, the gym page, a week in detail, and dark mode](docs/screens.png)

Most days you open it for two things: to tick off the gym and to log what you ate. Both take a few taps. The rest sits one step further in, so the main pages stay almost empty.

It's free, there are no ads, and you don't need an account.

## At the gym

Been today? Tap the big circle. The Gym page shows this week's ticks and how many days you've been this month and this year. Tap those numbers for a calendar, where you can fix a day you forgot, and a dot for every day of the year.

On Android you don't even have to open the app. The home screen widget asks whether you went, and if you scroll it down it shows your calories left.

<img src="docs/widget.png" width="340" alt="The two pages of the Android widget: gym days this week, and calories left today" />

## At the table

Take a photo of your plate. AI picks out the foods, then the app asks how much of each one you had, because a photo can't tell 100 g of rice from 200 g. You can also search for a food or add your own.

Your daily target comes from your age, height, weight and how active you are, using the Mifflin-St Jeor formula. If you want to lose weight, it won't cut you below 1,200 calories a day for women or 1,500 for men. On Android it can read the calories you burn from Health Connect as well.

History adds up the week and tells you how far under or over you are.

## Before you install

- Android will probably ask you to allow installs from your browser, since the app isn't on the Play Store.
- On iPhone, open the link in Safari and add it to your home screen **before** you log anything. Safari and the home screen icon keep separate data.
- The iPhone version has no widget and can't read your activity.
- Everything you log stays on your device. That also means there's no backup, so deleting the app deletes your log.
- All users share 300 meal scans a day, which is what fits in Cloudflare's free plan. When they run out you can still add food by hand.

## What happens to your photo

The app shrinks it first, which also strips out details like where it was taken. Then it goes to a small Cloudflare server, where Google's Gemma 4 model lists the foods. The server code doesn't save the photo.

## For developers

The app is written in TypeScript with React Native and Expo SDK 58, and the website comes from the same code. The scan server is a Cloudflare Worker with a Durable Object that counts the daily scans. You'll find the screens in `src/app`, the calorie and history maths next to their tests in `src`, and the server in `server`.

To run it, install [Node.js](https://nodejs.org) and then:

```bash
npm install
npx expo start --web
```

Everything works except the scanner, which needs a server of your own. A free Cloudflare account is enough:

```bash
cd server
npm install
npx wrangler deploy
```

Copy `.env.example` to `.env` and put your server's address in it. If you host the website too, set `WEBSITE` in `server/src/scan.ts` to its address, or the server will turn it away.

The widget and Health Connect don't work in Expo Go. For those, make a full Android build:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Run the checks with `npm test`, `npm run typecheck` and `npm run lint`.

---

Calorie numbers are estimates. This app is not a medical device and doesn't give medical advice. The pictures show sample data.
