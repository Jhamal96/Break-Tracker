# Break Tracker Dev

Run from this directory inside the full repository. Use Node 24, then run
`npm ci`, `npm run check` and `npx expo start --go`. Scan with a matching
Expo SDK 58 client. Use `npm run web` for a browser check.

Expo Router owns the MA / ZIP and Kitt native tabs. The OS controls native
tab materials. Web controls follow system transparency preferences. The app config
inlines the parent HTML and CSS into generated.ts before Metro starts.
Restart Metro after changing those files. The mobile preview blocks remote
scripts and network requests. It keeps independent AsyncStorage records for
each tab. No live Supabase writes or import of existing website records.

The preview workflow builds a standalone test APK using the generated
Android project's debug signing configuration. It does not publish a release.
For EAS with a configured Expo account, use
`npx eas-cli build --platform android --profile preview` or
`npx eas-cli build --platform ios --profile preview`. Physical iOS builds
require signing. The simulator profile targets iOS simulators.

Before release, test notification permissions, a locked-screen break with
three minutes left, completion, cancellation, and simultaneous vehicle
timers on hardware. Verify tab placement and accessibility settings.
The existing floating timer is an in-page fallback. Native system PiP and
Live Activities are outside this preview.
