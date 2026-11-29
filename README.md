# Chas

<img src="assets/icon.png" width="96" alt="Chas logo" />

**Chas** (from the Ukrainian word «час», "time") is a free, ad-free app that counts days to events, days since events, and progress to goals.
It runs on Android and iOS. Built with React Native, Expo and Expo Router.

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/home.png" width="200" alt="Home screen with the year card, a pinned counter and upcoming events" /></td>
    <td><img src="docs/screenshots/swipe.png" width="200" alt="Swipe actions: delete on the right, edit on the left" /></td>
    <td><img src="docs/screenshots/details.png" width="200" alt="Counter details" /></td>
  </tr>
  <tr>
    <td align="center">Year card and counters</td>
    <td align="center">Swipe to edit or delete</td>
    <td align="center">Counter details</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/new-counter.png" width="200" alt="New counter form: the card with the name and the icon, the colors, the start date and a reminder that repeats every week" /></td>
    <td><img src="docs/screenshots/calendar.png" width="200" alt="A list of events from the phone calendar, with a search field" /></td>
    <td><img src="docs/screenshots/settings.png" width="200" alt="Settings" /></td>
  </tr>
  <tr>
    <td align="center">New counter with a weekly reminder</td>
    <td align="center">Choose an event from the calendar</td>
    <td align="center">Settings</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/spider-home.png" width="200" alt="Home screen in the comic Spider-Verse look" /></td>
    <td><img src="docs/screenshots/spider-details.png" width="200" alt="Counter details in the Spider-Verse look, dark theme" /></td>
    <td><img src="docs/screenshots/spider-date.png" width="200" alt="The date dialog in the Spider-Verse look, dark theme" /></td>
  </tr>
  <tr>
    <td align="center">Spider-Verse look</td>
    <td align="center">Spider-Verse look, dark</td>
    <td align="center">Date dialog in the app style</td>
  </tr>
</table>

<img src="docs/screenshots/widgets.jpg" width="400" alt="Android widgets: a wide year widget and a counter widget with its progress bar" />

## Features

- **Year countdown** — how much of the year has passed, days and weekends left. The date at the top shows the year.
- **Countdown** — days left until a date, with a progress bar. It can repeat every month or every year (birthdays, bills).
- **Days since** — count days since a date, for habits. You can start again from today.
- **Goal** — progress from a start value to a target value, for example weight 88 → 80.
- **Reminders** (Android) — for a countdown: on the day, 1 day before or 1 week before. For all counters: on a date that you choose, once or every day, week or month. Each counter has its own reminder time. Tap the notification to open the counter.
- Counters in groups: pinned, upcoming (nearest first), since, goals and past. Pin a counter on its page to keep it at the top.
- Details: weeks and days left, weekends left, days passed of the total.
- Create and edit counters on the card itself: type the name in the card, tap the icon to change it,
  and choose one of 12 card colors under the card. The date, the repeat and the reminder are in one panel, with quick dates.
- **From the calendar** — choose an event from the phone calendar, and Chas makes a countdown with its name and date.
  Yearly and monthly events, for example birthdays, become repeating countdowns. Search the list by name. Chas only reads the calendar. It never changes it.
- Swipe a counter on the home screen: to the right to edit it, to the left to delete it.
- Android home screen widgets: the year, and one counter of your choice. Add them from Settings or from the home screen.
  Make a widget wide, and the text moves beside the ring or the number.
- Date and time pickers: dialogs in the app style on Android (they follow the look and the theme), the native picker on iOS.
- Light, dark and system themes, and six accent colors.
- **Two looks** — the classic look, and a comic Spider-Verse look. Tap the spider button on the home screen to switch.
- English, Ukrainian and French. The app follows the phone language, or you can choose one in Settings.
- All data stays on the device (AsyncStorage). The calendar events stay on the device too.

## Install

Download the latest `.apk` file from [Releases](https://github.com/vadym-loik/chasApp/releases) and open it on your Android phone.
Android asks you to allow installs from this source. The APK supports 64-bit ARM phones (`arm64-v8a`).

## Run

```bash
npm install
npm start          # scan the QR code with Expo Go on Android or iOS
npm run android    # open in an Android emulator or a connected device
npm run ios        # open in the iOS simulator (macOS only)
```

Widgets and the calendar do not work in Expo Go. To test them, make a development build (`npx expo run:android`) or build the APK (see below).

## Checks

```bash
npm run typecheck
npm run lint
npm test
```

## Release

GitHub Actions builds the releases:

- **CI** (`.github/workflows/ci.yml`) runs typecheck, lint and tests on each push to `main` and each pull request.
- **Release** (`.github/workflows/release.yml`) runs only by hand, from a tag `vX.Y.Z`. It builds and signs the APK and creates a draft release.
- **Security audit** (`.github/workflows/security.yml`) checks the workflows with [zizmor](https://docs.zizmor.sh) and the packages with `npm audit`. It runs by hand and when the workflows or `package-lock.json` change.

To make a release:

1. Raise `expo.version` and `expo.android.versionCode` in `app.json`, and `version` in `package.json`.
2. Commit, then `git tag -a vX.Y.Z -m "Chas X.Y.Z"` and `git push origin main vX.Y.Z`. The tag must match `expo.version`.
3. Open Actions → Release → Run workflow. In "Use workflow from", choose the tag `vX.Y.Z`.
4. When the workflow ends, edit the notes of the draft release and publish it.

The signing key is in the GitHub environment `release`. It accepts only `v*` tags. Only the `sign` job reads the key. The `build` job runs the npm and Gradle code without secrets.

## Build the APK on your computer

Needs JDK 17 and the Android SDK.

```bash
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

`prebuild` changes the `android` and `ios` scripts in `package.json`. Put them back before you commit.
Then sign `android/app/build/outputs/apk/release/app-release.apk` with your release key (`apksigner`).

## Logo

`scripts/generate-icons.sh` generates all icons (app icon, Android adaptive icon, splash, favicon) from one SVG design.
It needs `rsvg-convert`.

## Project structure

```
src/
├── app/            # Screens (Expo Router)
│   ├── _layout.tsx # Providers, stack navigator, gestures, reminders
│   ├── index.tsx   # Year countdown and counter groups
│   ├── edit.tsx    # Create or edit a counter
│   ├── [id].tsx    # Counter details
│   └── settings.tsx# Appearance (theme, accent color, language), widgets, backup, support
├── components/     # UI parts
├── models/         # TypeScript types
├── i18n/           # Translations (en, uk, fr)
├── services/       # Storage (AsyncStorage), reminders (notifications), backup and calendar
├── theme/          # Colors
├── utils/          # Day, year, percent and reminder calculations
├── widgets/        # Android widgets and their configuration screen
└── AppProvider.tsx # Settings, theme and language for all screens
index.ts            # Entry: Expo Router and widget registration
.github/workflows/  # CI and release builds
```

## About the screenshots

The screenshots come from the Android emulator with demo data, with the changes after version 1.4.0.
The widget picture comes from an Android phone with version 1.3.0.
The web build has no reminders and no widgets. It uses the browser date and time inputs.

## Roadmap

- Calendar view of all events.
- Tags.

## License

[MIT](LICENSE) © 2026 Vadym Loik
