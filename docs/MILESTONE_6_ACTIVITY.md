# Milestone 6 — Activity Screen

> **Duration:** Week 6–7
> **Goal:** Build the Activity tab displaying weekly and monthly lifting volume charts, exercise-specific progression tracking, personal records, and workout history — giving the user a full picture of their long-term progress.

---

## 🎯 Objectives

- [ ] Lifting Volume bar chart (4-week view)
- [ ] Time range toggle (1W / 1M / 3M / 1Y)
- [ ] Per-exercise progression timeline (Bicep Curl example)
- [ ] Personal records list
- [ ] Workout history log
- [ ] Summary stats (total sessions, avg volume, streak)
- [ ] Exercise comparison widget

---

## 📦 New Dependencies

```bash
# Charts (bar + line)
npm install react-native-gifted-charts
# already installed in M2 — just confirm it covers bar charts

# or Victory Native (alternative)
npm install victory-native

# Calendar (for workout history heatmap)
npm install react-native-calendars
```

---

## 🗂️ File Structure — This Milestone

```
src/
├── screens/
│   └── activity/
│       ├── ActivityScreen.tsx           ← Main screen
│       └── ExerciseProgressScreen.tsx   ← Drill into one exercise
├── components/
│   └── activity/
│       ├── VolumeBarChart.tsx           ← Grouped bar chart
│       ├── TimeRangeSelector.tsx        ← 4W | 1M | 3M | 1Y tabs
│       ├── ExerciseProgressCard.tsx     ← Progress slider per exercise
│       ├── PRCard.tsx                   ← Personal record highlight
│       ├── WorkoutHistoryRow.tsx        ← Single past session row
│       ├── StatsSummaryRow.tsx          ← Sessions / Avg / Streak row
│       └── ActivityHeatmap.tsx          ← Optional calendar heatmap
├── store/
│   └── slices/
│       └── activitySlice.ts
├── services/
│   └── activity.service.ts
├── hooks/
│   └── useActivity.ts
└── types/
    └── activity.types.ts
```

---

## 🎨 Screen Layout

```
┌──────────────────────────────────────────┐
│  📊 Activity              4 Weeks  ||||  │  ← Header + range toggle
├──────────────────────────────────────────┤
│                                          │
│  Lifting Volume               12,550 kg  │
│                                          │
│  77m ┤                                   │
│      │      ████                        │
│      │  ░░░ ████ ░░░ ████              │  ← Bar chart
│      │  ░░░ ████ ░░░ ████ ████        │
│      └──────────────────────────────    │
│      510g  6.9kg  11.5kg  8.664kg       │
│                                          │
│  ────────────────────────────────────   │
│                                          │
│  👥 Bicep Curl          20 kg × 10 reps │
│  April 16  ●────────────  (progress)    │
│  April 21  ●──────────────────  25kg   │
│                                          │
│  ────────────────────────────────────   │
│                                          │
│  Personal Records                        │
│  🏆 Bench Press    100 kg × 6 reps      │
│  🏆 Bicep Curl      30 kg × 8 reps      │
│  🏆 Lat Pulldown    75 kg × 10 reps     │
│                                          │
│  ────────────────────────────────────   │
│                                          │
│  Workout History                         │
│  Mon Apr 21  Bicep Curl   25kg × 8r     │
│  Fri Apr 18  Bench Press  95kg × 8r     │
│  Wed Apr 16  Lat Pull     60kg × 10r    │
│                                          │
└──────────────────────────────────────────┘
```

---

## 🧩 Component Details

### `VolumeBarChart`

```ts
interface VolumeBarChartProps {
  data: VolumeDataPoint[];
  range: '4W' | '1M' | '3M' | '1Y';
  totalVolume: number;
}

interface VolumeDataPoint {
  label: string;       // e.g. "Mon", "Week 1", "Jan"
  volumeKg: number;
  // Broken down by muscle group for stacked bars (optional)
  breakdown?: {
    chest: number;
    back: number;
    legs: number;
    arms: number;
    shoulders: number;
  };
}
```

**Visual Spec:**
- Stacked or grouped bars
- Blue bars (`#3B82F6`) for primary, orange (`#FB923C`) for secondary
- Axis labels in muted text, no heavy grid lines
- Tapping a bar shows a tooltip with exact volume

---

### `TimeRangeSelector`

```ts
interface TimeRangeSelectorProps {
  selected: '4W' | '1M' | '3M' | '1Y';
  onChange: (range: string) => void;
}
```

Pill-style tabs. Active pill has blue background, others are transparent with border.

---

### `ExerciseProgressCard`

Displays the progression of a specific exercise across dates as a horizontal slider/timeline.

```ts
interface ExerciseProgressCardProps {
  exercise: string;
  sessions: ExerciseSession[];  // sorted by date
}

interface ExerciseSession {
  date: string;           // "April 16"
  weightKg: number;
  reps: number;
  sets: number;
}
```

**Visual:** Each session is a labeled dot on a horizontal track. Line fills between dots. Color shifts from blue → green as weight increases.

From mockup:
```
👥 Bicep Curl             20 kg × 10 reps
April 16  ●──────────────────
April 21  ●──────────────────────────  25 kg × 8 reps
```

---

### `PRCard`

```ts
interface PRCardProps {
  exercise: string;
  weightKg: number;
  reps: number;
  achievedAt: string;   // date string
  isNew?: boolean;      // show "NEW 🎉" badge
}
```

---

### `WorkoutHistoryRow`

```ts
interface WorkoutHistoryRowProps {
  date: string;
  exercise: string;
  weightKg: number;
  reps: number;
  sets: number;
  duration?: number;    // minutes
  onPress: () => void;
}
```

---

### `StatsSummaryRow`

Top-level summary numbers shown as a horizontal card row.

```ts
interface StatsSummaryRowProps {
  totalSessions: number;
  avgVolumeKg: number;
  currentStreak: number;   // days
  longestStreak: number;
}
```

Example display:
```
  42          12,300 kg     🔥 7 days
Sessions    Avg Volume      Current Streak
```

---

## 📊 Data Types (`activity.types.ts`)

```ts
export interface ActivityOverview {
  range: '4W' | '1M' | '3M' | '1Y';
  totalVolumeKg: number;
  volumeByDay: VolumeDataPoint[];
  exerciseProgressions: ExerciseProgression[];
  personalRecords: PersonalRecord[];
  recentSessions: WorkoutSession[];
  stats: {
    totalSessions: number;
    avgVolumeKg: number;
    currentStreak: number;
    longestStreak: number;
  };
}

export interface ExerciseProgression {
  exercise: string;
  exerciseId: string;
  sessions: ExerciseSession[];
  trend: 'improving' | 'plateau' | 'declining';
  percentChange: number;
}

export interface PersonalRecord {
  exercise: string;
  exerciseId: string;
  weightKg: number;
  reps: number;
  achievedAt: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  exercises: string[];
  totalVolumeKg: number;
  durationMinutes: number;
  primaryExercise: string;
}
```

---

## 🗃️ State Shape (`activitySlice.ts`)

```ts
interface ActivityState {
  overview: ActivityOverview | null;
  selectedRange: '4W' | '1M' | '3M' | '1Y';
  selectedExercise: string | null;
  isLoading: boolean;
  error: string | null;
}
```

---

## 📱 Exercise Progress Drill-Down Screen

Tapping an exercise card opens a full-screen view of that exercise's history.

```
┌─────────────────────────────────────┐
│  ← Bicep Curl Progress              │
│                                     │
│  Personal Best: 30 kg × 8 reps 🏆  │
│                                     │
│  [Line Chart — weight over time]    │
│  30kg ┤           ●                 │
│  25kg ┤       ●───╯                 │
│  20kg ┤   ●───╯                     │
│       └────────────────────────     │
│       Apr 16  Apr 21  Apr 28        │
│                                     │
│  Session History                    │
│  Apr 21   25 kg × 8 reps × 3 sets  │
│  Apr 16   20 kg × 10 reps × 3 sets │
│  Apr 10   20 kg × 10 reps × 2 sets │
│  ...                                │
└─────────────────────────────────────┘
```

---

## 🔗 API Endpoints (Activity)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/activity/overview?range=4W` | Full activity overview |
| GET | `/activity/volume?range=4W` | Lifting volume time series |
| GET | `/activity/prs` | All personal records |
| GET | `/activity/history?page=1` | Paginated session history |
| GET | `/activity/exercise/:id/progress` | Per-exercise progression |
| GET | `/activity/streak` | Current and longest streak |

---

## ✅ Acceptance Criteria

- [ ] Bar chart renders volume data for selected time range
- [ ] Time range toggle switches between 4W / 1M / 3M / 1Y
- [ ] Totals update correctly when range changes
- [ ] Bicep Curl (and other exercise) progress cards show correctly
- [ ] Progress track shows weight increase between sessions
- [ ] Personal Records list shows all-time PRs per exercise
- [ ] Workout History scrolls with correct session data
- [ ] Stats summary row shows correct session count, avg, streak
- [ ] Tapping an exercise card opens drill-down screen
- [ ] Drill-down shows line chart + full session history
- [ ] Empty state shown if user has no workout data yet

---

## 🏁 Project Completion Checklist

After Milestone 6, the app should have:

- [x] M1 — Auth (Login + Signup)
- [x] M2 — Workout (live tracking + sensor)
- [x] M3 — Nutrition (calorie + meal logging)
- [x] M4 — Community (social feed + interactions)
- [x] M5 — AI Assistant (contextual chat coach)
- [x] M6 — Activity (charts + history + PRs)

**Post-launch considerations:**
- Push notifications (workout reminders, PR alerts, community likes)
- Apple Watch / WearOS companion app
- Offline mode with sync
- App Store / Play Store submission
- Analytics integration (Amplitude / Mixpanel)
- Crash reporting (Sentry / Bugsnag)

---

*← [Milestone 5](./MILESTONE_5_AI_ASSISTANT.md) | [Milestone 7 →](./MILESTONE_7_PLANNER.md)*
