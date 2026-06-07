# @vigil/mobile — Capacitor Shell

Wraps the `/worker` Next.js route in a native iOS/Android app via Capacitor.
The WebView loads from `http://localhost:3000/worker` in development.

---

## One-time machine setup

Run these **once** on a fresh Mac:

```bash
# 1. Point xcode-select at Xcode.app (not just CLI tools)
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer

# 2. Install CocoaPods
sudo gem install cocoapods
# or: brew install cocoapods

# 3. Accept Xcode license
sudo xcodebuild -license accept
```

---

## iOS (Xcode simulator)

```bash
# From repo root — start the Next.js dev server first
npm run dev --workspace=apps/web

# Then from apps/mobile:
cd apps/mobile
npm install
npx cap sync ios        # syncs web assets + config into Xcode project
npx cap open ios        # opens Vigil.xcworkspace in Xcode
```

In Xcode:
1. Select a simulator (e.g. iPhone 15 Pro)
2. Press ▶ Run

The app loads `http://localhost:3000/worker` — the iOS simulator shares the Mac's network.

---

## Android (Android Studio)

```bash
npm install
npx cap add android      # first time only
npx cap sync android
npx cap open android
```

> For Android emulator, change `server.url` in `capacitor.config.ts` from
> `localhost` to `10.0.2.2` — emulators route to the host via that IP.

---

## After pulling new worker UI changes

```bash
npx cap sync   # re-syncs config; dev server handles hot reload automatically
```

---

## Permissions granted (Info.plist)

| Permission | Reason |
|---|---|
| Camera | Photograph pest detections |
| Microphone | Record voice notes |
| Photo Library | Attach images to treatment logs |
