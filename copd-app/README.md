# Steady Breath

A free COPD helper for Android, iPhone/iPad and Windows. No account, no internet needed, notes stay on the device.
**This is a prototype. Do not give it to patients before the steps in [docs/SAFETY.md](docs/SAFETY.md).** Why it is built this way: [docs/RESEARCH.md](docs/RESEARCH.md).

## Get the apps
GitHub → Actions → "COPD app" → latest run → Artifacts (you must be signed in).
- **Windows:** `windows` → run `Steady-Breath-Setup-….exe`. It is not signed, so Windows shows a warning. `Steady-Breath-Portable-….exe` runs without installing.
- **Android:** `android` → open `Steady-Breath-android.apk` on the phone. Test build: make a backup before installing a newer one, because you may have to uninstall first.
- **iPhone:** Apple only allows installing with an Apple Developer account. On a Mac: `npm ci && npm run sync && npx cap open ios`, choose your team, press Run. The `iphone` artifact only runs in the Mac simulator.
- **Any phone, in the browser:** the web version is published from the repository's `docs` folder (Settings → Pages → Deploy from a branch → `/docs`). On an iPhone, open it in Safari, tap Share → Add to Home Screen, and use the new icon. It works without internet after the first visit. It cannot send reminders.

## Work on it
Node 24, plus Java 21 and the Android SDK for Android.

    npm ci
    npm run dev        # in a browser
    npm test           # rules, backup, report, translations
    npm run build && node scripts/e2e.cjs   # full walk-through (needs Playwright)
    npm run web && node scripts/web-check.cjs   # refresh /docs and check it offline
    npm run android    # APK
    npm run windows    # installer (on Windows)

One codebase: `src/core` (rules and data), `src/ui` (screens), `src/i18n` (languages), `src/platform.ts` (device differences), `electron/` (Windows), `android/`, `ios/`.
