# TrackFit / Gymawya Mobile App

Expo React Native fitness application with a developer IMU pipeline for phone-sensor acquisition, recording, replay, calibration, and preprocessing.

## Start the project

For complete Windows and physical-phone instructions, read [START_PROJECT_WINDOWS.md](./START_PROJECT_WINDOWS.md).

Quick start from PowerShell:

```powershell
cd C:\Users\Mohamed\Documents\trackfit
npm install
npx expo start --lan --clear
```

Install Expo Go on the phone, connect the phone and PC to the same Wi-Fi network, then scan the QR code shown by Expo.

## Useful commands

```powershell
npm start                 # Start Expo
npm run android           # Open Android target
npm run ios               # Open iOS target (requires macOS)
npm run web               # Open web target; IMU acceptance testing requires a phone
npx tsc --noEmit          # TypeScript verification
npm run lint              # ESLint
```

## IMU developer tools

After opening the app, go to **Workout** and tap the motion-sensor icon:

- **Sensor Lab** — live acquisition and timing diagnostics
- **Recordings** — capture, annotate, export, and replay raw IMU sessions
- **Active workout sensor sets** — calibrate, capture, review/correct detected reps, or continue manually
- **Process** — stationary calibration and preprocessing experiments

The backend is not included in this repository. IMU development works without it, but backend synchronization will log network errors unless `EXPO_PUBLIC_API_URL` points to a running API.
