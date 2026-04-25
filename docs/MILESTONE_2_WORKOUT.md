# Milestone 2 — Workout Screen

> **Duration:** Week 2–3  
> **Goal:** Build the core workout tracking screen with real-time rep counting, motion chart, form feedback, and workout summary — including BLE sensor integration.

---

## 🎯 Objectives

- [ ] Build Workout main screen layout
- [ ] Exercise selector with drill-down navigation
- [ ] Real-time REPS counter widget
- [ ] Range, Tempo, and Status indicators
- [ ] Animated Motion Chart (rep waveform)
- [ ] Workout Summary panel (total reps, failure state)
- [ ] Progress Overview section (calories + exercises)
- [ ] BLE sensor connection service
- [ ] Start/Stop Workout flow

---

## 📦 New Dependencies

```bash
# BLE Sensor communication
npm install react-native-ble-plx

# Animated charts / waveform
npm install react-native-gifted-charts
# or
npm install victory-native

# Reanimated (if not already added)
npm install react-native-reanimated

# Gesture Handler
npm install react-native-gesture-handler
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── screens/
│   └── workout/
│       ├── WorkoutScreen.tsx          ← Main screen
│       └── ExerciseSelectorScreen.tsx ← Drill-down exercise picker
├── components/
│   └── workout/
│       ├── RepsCounter.tsx            ← Big rep number + status row
│       ├── MotionChart.tsx            ← Animated waveform chart
│       ├── WorkoutSummaryCard.tsx     ← Total reps, failure badge
│       ├── ProgressOverviewCard.tsx   ← Calories + exercise list
│       ├── SensorStatusBadge.tsx      ← Connected/Disconnected pill
│       └── ExerciseRow.tsx            ← Single exercise line item
├── store/
│   └── slices/
│       └── workoutSlice.ts
├── services/
│   └── sensor.service.ts             ← BLE communication layer
├── hooks/
│   ├── useSensor.ts
│   └── useWorkout.ts
└── types/
    └── workout.types.ts
```

---

## 🎨 Screen Layout

```
┌───────────────────────────────────────────┐
│  👤 Welcome Back, Michael    📶  🔋  ⚙️   │  ← Header
│  ✅ Connected to Sensor                    │
├────────────────────┬──────────────────────┤
│ 🏋️  Dumbbell Curl > │  Workout Summary     │
│                    │  TOTAL REPS          │
│  ┌──────────────┐  │  10   45kg × 10 reps │
│  │    REPS      │  │  REACHED FAILURE     │
│  │     10       │  │  [Yes] Improve Form  │
│  │ RANGE TEMPO  │  ├──────────────────────┤
│  │  90% Ctrl    │  │ 🔵 Progress Overview │
│  │ STATUS: GOOD │  │  Today  1850/2500kcal│
│  └──────────────┘  │  Bench Press 45kg×8  │
│                    │  Lat Pull  60kg×10   │
│  [Motion Chart]    ├──────────────────────┤
│  ~~~∿∿∿~~~         │  Community Updates   │
│                    │  [Daniel Jones PR]   │
│  [START WORKOUT]   │                      │
├────────────────────┤  Activity   4 Weeks  │
│  Progress Overview │  [Bar Chart]         │
│  Today  12,500 kg  ├──────────────────────┤
│  Bench  45kg × 8   │  Bicep Curl History  │
│  Lat    60kg × 10  │  Apr 16 ●──── 20kg   │
│  [Area Chart]      │  Apr 21 ●──── 25kg   │
└────────────────────┴──────────────────────┘
```

---

## 🧩 Component Details

### `RepsCounter`

Displays the live rep count with supporting metrics.

```ts
interface RepsCounterProps {
  reps: number;
  range: number;         // percentage 0–100
  tempo: 'Controlled' | 'Fast' | 'Explosive';
  status: 'Good' | 'Poor' | 'Excellent';
}
```

**Visual Rules:**
- Status `Good` → green badge with checkmark
- Status `Poor` → red badge with warning
- Rep number animates on each new rep (scale pulse)

---

### `MotionChart`

Displays a smooth waveform showing the motion pattern of each rep.

```ts
interface MotionChartProps {
  data: number[];          // raw sensor values (amplitude)
  isLive: boolean;
  repMarkers: number[];    // indices of detected rep peaks
}
```

**Design:**
- Dark card background (`#161B27`)
- Blue line (`#60A5FA`) with white dot markers at each rep peak
- Subtle blue fill beneath the line
- Auto-scrolls right during live session
- X-axis hidden during live; timestamps shown post-session

---

### `WorkoutSummaryCard`

```ts
interface WorkoutSummaryProps {
  totalReps: number;
  weightKg: number;
  repsPerSet: number;
  reachedFailure: boolean;
  formFeedback?: string;
}
```

**Visual Rules:**
- `reachedFailure = true` → red `Yes` badge + advisory text
- `reachedFailure = false` → green `No` badge

---

### `SensorStatusBadge`

```ts
interface SensorStatusProps {
  connected: boolean;
  deviceName?: string;
}
```

- Connected → green dot + "Connected to Sensor"
- Searching → pulsing yellow dot + "Searching..."
- Disconnected → grey dot + "No Sensor"

---

## 📡 Sensor Service (`sensor.service.ts`)

```ts
class SensorService {
  // Start scanning for BLE devices
  startScan(): Promise<void>

  // Connect to a specific sensor device
  connect(deviceId: string): Promise<void>

  // Subscribe to motion data stream
  subscribeToMotion(callback: (data: MotionData) => void): Subscription

  // Disconnect
  disconnect(): Promise<void>

  // Check connection status
  isConnected(): boolean
}

interface MotionData {
  timestamp: number;
  accelerometerX: number;
  accelerometerY: number;
  accelerometerZ: number;
  amplitude: number;      // pre-processed value for chart
  repDetected: boolean;   // true when a rep peak is detected
}
```

---

## 🗃️ State Shape (`workoutSlice.ts`)

```ts
interface WorkoutState {
  currentExercise: Exercise | null;
  isActive: boolean;
  startTime: string | null;
  reps: number;
  sets: Set[];
  motionData: number[];
  repMarkers: number[];
  range: number;
  tempo: 'Controlled' | 'Fast' | 'Explosive';
  status: 'Good' | 'Poor' | 'Excellent';
  reachedFailure: boolean;
  sensor: {
    connected: boolean;
    deviceId: string | null;
    deviceName: string | null;
  };
  summary: WorkoutSummary | null;
}

interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  iconUrl?: string;
}

interface Set {
  setNumber: number;
  reps: number;
  weightKg: number;
  timestamp: string;
  status: string;
}
```

---

## 🔄 Workout Flow

```
User Opens Workout Tab
        │
        ▼
Exercise Selector (Dumbbell Curl)
        │
        ▼
Sensor Connection Check
   ├── Connected → Enable "START WORKOUT"
   └── Not Connected → Show "Connect Sensor" prompt
        │
        ▼
[START WORKOUT] pressed
        │
        ▼
Live Session Active
   ├── Sensor streams MotionData
   ├── Rep detection algorithm fires
   ├── Rep counter increments
   ├── Motion chart updates
   └── Form/range/tempo analyzed
        │
        ▼
[STOP WORKOUT] pressed
        │
        ▼
Generate WorkoutSummary
   ├── Total reps, sets, volume
   ├── Failure detection
   └── Save to backend
        │
        ▼
Show Summary Card
```

---

## 🏋️ Exercise Selector Screen

A searchable list of exercises grouped by muscle group.

```
┌──────────────────────────────┐
│  ← Select Exercise           │
│  🔍 Search exercises...      │
├──────────────────────────────┤
│  CHEST                       │
│  ▸ Bench Press               │
│  ▸ Dumbbell Fly              │
│  ▸ Push-Up                   │
│  BACK                        │
│  ▸ Lat Pulldown              │
│  ▸ Bent-Over Row             │
│  BICEPS                      │
│  ▸ Dumbbell Curl  ← selected │
│  ▸ Barbell Curl              │
└──────────────────────────────┘
```

---

## 🔗 API Endpoints (Workout)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/exercises` | List all exercises |
| GET | `/exercises/:id` | Single exercise detail |
| POST | `/workouts` | Save completed workout |
| GET | `/workouts?limit=10` | Recent workout history |
| GET | `/workouts/:id` | Single workout detail |
| GET | `/workouts/summary/today` | Today's progress overview |

---

## ✅ Acceptance Criteria

- [ ] Exercise selector opens and allows choosing an exercise
- [ ] Sensor status badge shows correct connection state
- [ ] Rep counter increments correctly from sensor data
- [ ] Range, Tempo, Status update in real time
- [ ] Motion chart animates smoothly with white peak dots
- [ ] Workout Summary shows total reps, weight, failure status
- [ ] Progress Overview shows today's calorie progress + exercises
- [ ] START WORKOUT button triggers workout session
- [ ] Completed workout is saved to backend
- [ ] Works correctly when sensor is not available (manual mode)

---

*← [Milestone 1](./MILESTONE_1_SETUP_AUTH.md) | [Milestone 3 →](./MILESTONE_3_NUTRITION.md)*
