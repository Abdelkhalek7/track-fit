# Starting TrackFit on this Windows PC

This guide assumes the project is located at:

```text
C:\Users\Mohamed\Documents\trackfit
```

## 1. Install prerequisites

Install these once:

1. Node.js 20 LTS or newer, including npm.
2. Expo Go on the physical Android or iOS phone.
3. Git, if the project will be pulled from a remote repository.

Confirm Node and npm are available in a new PowerShell window:

```powershell
node --version
npm --version
```

If either command is not recognized, restart PowerShell after installing Node.js. If it still fails, add the Node.js installation directory to the Windows `PATH`.

## 2. Open the project

In PowerShell:

```powershell
cd C:\Users\Mohamed\Documents\trackfit
```

Confirm the location:

```powershell
Get-Location
```

## 3. Install dependencies

This project uses `package-lock.json`, so use npm:

```powershell
npm install
```

Run this again after pulling a change that modifies `package.json` or `package-lock.json`.

## 4. Configure the optional backend

The mobile app can start without a backend. IMU Sensor Lab, recording, replay, and preprocessing are local features.

The backend itself is not part of this repository. Without it, messages such as these are expected:

```text
TypeError: Network request failed
saveWorkoutConfig error
saveWorkoutDraft error
```

To connect a backend, create `.env` from the example:

```powershell
Copy-Item .env.example .env
```

For web or an iOS simulator on this PC:

```dotenv
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

For an Android emulator:

```dotenv
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
```

For a physical phone, `localhost` and `10.0.2.2` will not reach this PC. Find the PC's Wi-Fi IPv4 address with `ipconfig`, then use it in `.env`, for example:

```dotenv
EXPO_PUBLIC_API_URL=http://192.168.0.120:5000/api
```

The backend must listen on `0.0.0.0:5000`, and Windows Firewall must allow port 5000. Restart Expo after changing `.env`.

## 5. Start Expo for a physical phone

Connect the phone and PC to the same Wi-Fi network. Disable VPNs temporarily if LAN discovery is unreliable.

Start Metro:

```powershell
npx expo start --lan --clear
```

Keep this PowerShell window open. It displays application logs and runtime errors.

If Expo asks for account authentication because the project is linked to EAS, sign in interactively:

```powershell
npx expo login
```

Then start Expo again. Do not add `--non-interactive`; Expo may need to request authentication or another port.

### If port 8081 is already occupied

Use another explicit port:

```powershell
npx expo start --lan --port 8082 --clear
```

### Offline fallback

If Expo cannot access its online services, use:

```powershell
npx expo start --offline --port 8082 --clear
```

Do not combine `--offline` and `--lan`; Expo treats them as mutually exclusive host modes.

## 6. Open the app on the phone

1. Open Expo Go.
2. Scan the QR code shown in PowerShell.
3. If scanning is unavailable, enter the `exp://` address printed by Expo manually.
4. Wait for the first bundle to compile. The first load can take longer than later refreshes.

When using a manual address, it resembles:

```text
exp://192.168.0.120:8082
```

Use the actual Wi-Fi IPv4 address printed for this PC—not the example address above.

If Windows asks whether Node.js may communicate through the firewall, allow it on **Private networks**.

## 7. Test the IMU pipeline

Use a physical phone. Browser and simulator sensor data are not acceptance targets.

1. Open the **Workout** tab.
2. Complete onboarding if the Workout screen is gated.
3. Tap the motion-sensor icon beside the date controls.

### Phase 1: Sensor Lab

1. Tap **Check**.
2. On Android, raw accelerometer and gyroscope streaming does not require a runtime prompt.
3. Select `10 ms`, `20 ms`, or `50 ms`.
4. Tap **Start**.
5. Move and rotate the phone and confirm values and observed sampling statistics update.
6. Tap **Stop** before leaving the screen.

### Phase 2: Recording and replay

1. From Sensor Lab, tap **Recordings**.
2. Enter the exercise/dataset, placement, and phone orientation.
3. Tap **Start recording**.
4. Add rep markers if needed.
5. Tap **Stop & save**.
6. Test immediate, 4x, and step replay modes.

### Phase 3: Calibration and preprocessing

1. Record at least three stationary seconds before beginning movement.
2. Return to Sensor Lab and tap **Process**.
3. Select a filter cutoff.
4. Tap the recording to analyze it.
5. Review calibration quality, observed rate, interpolation, spike modifications, discontinuities, RMS, and estimated delay.

## 8. Verify the code

Run the TypeScript check:

```powershell
npx tsc --noEmit
```

Run lint:

```powershell
npm run lint
```

Phase 3 also has a deterministic verification fixture at `scripts/verify-phase3.ts`.

Phases 4–6 have deterministic fixtures at `scripts/verify-phase4.ts`, `scripts/verify-phase5.ts`, and `scripts/verify-phase6.ts`.

## Troubleshooting

### Expo Go says “Something went wrong” or “Response error”

1. Read the Metro output in PowerShell; the phone message is usually generic.
2. Confirm the phone and PC are on the same Wi-Fi subnet.
3. Disable VPN and mobile data temporarily.
4. Allow Node.js through Windows Firewall on Private networks.
5. Restart with a clean cache:

   ```powershell
   npx expo start --lan --port 8082 --clear
   ```

6. Fully close and reopen Expo Go before scanning again.

### Expo cannot resolve `App`

The project entry point is the root `index.js`, and `package.json` must contain:

```json
"main": "index.js"
```

Remove mixed package-manager output and reinstall with npm:

```powershell
Remove-Item node_modules -Recurse -Force
npm install
npx expo start --lan --clear
```

Only run that removal from `C:\Users\Mohamed\Documents\trackfit` after confirming the current location with `Get-Location`.

### The phone loads but API requests fail

The app is running correctly, but the configured backend is unreachable. See step 4. On a physical phone, use the PC's LAN IPv4 address instead of `localhost` or `10.0.2.2`.

### Sensor Lab remains empty

1. Confirm this is a physical phone.
2. Tap **Check**, then **Start**.
3. Keep Expo Go in the foreground.
4. Confirm the state is `STREAMING`.
5. Backgrounding the app intentionally stops capture; start a new stream after returning.
